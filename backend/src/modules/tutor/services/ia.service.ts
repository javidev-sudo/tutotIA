import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Configuracion } from '../../../config/configuracion.js';
import type { Ejercicio } from '../../contenido/entities/ejercicio.entity.js';
import { NivelAyuda } from '../entities/ayuda-solicitada.entity.js';
import {
  INSTRUCCIONES_CHAT,
  INSTRUCCIONES_CLASIFICAR,
  INSTRUCCIONES_FOTO,
  INSTRUCCIONES_ORIENTACION,
  describirEjercicio,
} from './prompts.js';

export interface ContextoOrientacion {
  ejercicio: Ejercicio;
  nivel: NivelAyuda;
  borrador?: string;
  ayudasPrevias: string[];
}

export interface MensajeHistorial {
  rol: 'estudiante' | 'tutor';
  contenido: string;
}

export interface ContextoChat {
  ejercicio: Ejercicio;
  /** Últimas respuestas que envió el estudiante (más reciente al final). */
  intentos: string[];
  historial: MensajeHistorial[];
  mensaje: string;
  /** Foto del procedimiento escrito a mano (opcional). */
  imagen?: { datos: Buffer; tipo: string };
}

export interface RespuestaChatIa {
  mensaje: string;
  /** El estudiante pidió la solución directa (CU17). */
  pideSolucion: boolean;
}

const TIEMPO_MAXIMO_MS = 15_000;
/** Leer una foto de un procedimiento escrito a mano toma más tiempo. */
const TIEMPO_MAXIMO_CON_IMAGEN_MS = 25_000;

/**
 * Punto único de integración con la IA: Gemini en Vertex AI (Google Cloud).
 *
 * Regla: ningún método lanza errores hacia afuera. Si la IA no está configurada,
 * tarda demasiado o falla, devuelven null y el tutor usa su respaldo predefinido.
 * Todo lo que devuelve pasa después por el GuardarrailService.
 */
@Injectable()
export class IaService {
  private readonly logger = new Logger(IaService.name);
  private readonly cliente: GoogleGenAI | null;
  readonly modelo: string;

  constructor(config: ConfigService<Configuracion, true>) {
    this.modelo = config.get('GEMINI_MODELO', { infer: true });
    this.cliente = this.crearCliente(
      config.get('GOOGLE_CLOUD_PROJECT', { infer: true }),
      config.get('GOOGLE_CLOUD_LOCATION', { infer: true }),
      config.get('GOOGLE_APPLICATION_CREDENTIALS', { infer: true }),
    );
  }

  estaDisponible(): boolean {
    return this.cliente !== null;
  }

  /** CU13/CU14: pista (nivel 1) o pregunta orientadora (nivel 2). El nivel 3 usa los pasos del banco. */
  async generarOrientacion(ctx: ContextoOrientacion): Promise<string | null> {
    if (ctx.nivel === NivelAyuda.EXPLICACION) return null;

    const tipo = ctx.nivel === NivelAyuda.PISTA ? 'UNA PISTA breve' : 'UNA PREGUNTA ORIENTADORA';
    const contenido = [
      describirEjercicio(ctx.ejercicio),
      ctx.borrador ? `Lo que el estudiante lleva escrito:\n${ctx.borrador}` : 'El estudiante aún no escribió nada.',
      ctx.ayudasPrevias.length
        ? `Ayudas que ya recibió (no las repitas):\n- ${ctx.ayudasPrevias.join('\n- ')}`
        : '',
      `Escribe ${tipo} para el estudiante.`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const texto = await this.generar(INSTRUCCIONES_ORIENTACION, contenido);
    return texto?.trim() || null;
  }

  /** CU16/CU17: respuesta socrática en el chat; detecta si el estudiante pide la solución. */
  async responderChat(ctx: ContextoChat): Promise<RespuestaChatIa | null> {
    const contenido = [
      describirEjercicio(ctx.ejercicio),
      ctx.intentos.length
        ? `Respuestas que envió el estudiante:\n- ${ctx.intentos.join('\n- ')}`
        : 'El estudiante aún no envió respuestas.',
      ctx.historial.length
        ? `Conversación previa:\n${ctx.historial.map((m) => `${m.rol}: ${m.contenido}`).join('\n')}`
        : '',
      `Nuevo mensaje del estudiante:\n${ctx.mensaje}`,
      ctx.imagen ? INSTRUCCIONES_FOTO : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    const imagen = ctx.imagen
      ? { inlineData: { mimeType: ctx.imagen.tipo, data: ctx.imagen.datos.toString('base64') } }
      : null;
    const esquema = {
      type: 'object',
      properties: {
        mensaje: { type: 'string' },
        pideSolucion: { type: 'boolean' },
      },
      required: ['mensaje', 'pideSolucion'],
    };
    const texto = await this.generar(INSTRUCCIONES_CHAT, contenido, esquema, imagen);
    const json = this.parsear<RespuestaChatIa>(texto);
    if (!json || typeof json.mensaje !== 'string' || !json.mensaje.trim()) return null;
    return { mensaje: json.mensaje.trim(), pideSolucion: json.pideSolucion === true };
  }

  /** CU11: código del tipo de error (del catálogo del ejercicio) o null. */
  async clasificarError(ejercicio: Ejercicio, respuesta: string): Promise<string | null> {
    const codigos = (ejercicio.erroresComunes ?? []).map((e) => e.codigo);
    if (!codigos.length) return null;

    const contenido = [
      describirEjercicio(ejercicio),
      `Respuesta INCORRECTA del estudiante:\n${respuesta}`,
      `Tipos de error posibles:\n${(ejercicio.erroresComunes ?? [])
        .map((e) => `- ${e.codigo}: ${e.nombre}. ${e.descripcion}`)
        .join('\n')}\n- ninguno: no se puede determinar.`,
    ].join('\n\n');

    const texto = await this.generar(INSTRUCCIONES_CLASIFICAR, contenido, {
      type: 'object',
      properties: { codigo: { type: 'string', enum: [...codigos, 'ninguno'] } },
      required: ['codigo'],
    });
    const codigo = this.parsear<{ codigo?: string }>(texto)?.codigo;
    return codigo && codigos.includes(codigo) ? codigo : null;
  }

  /** CU22: respuesta JSON libre, con más margen que el chat para escribir un ejercicio completo. */
  async generarJson<T>(
    instrucciones: string,
    contenido: string,
    esquema: Record<string, unknown>,
    opciones: { temperatura: number; razonamiento: ThinkingLevel },
  ): Promise<T | null> {
    return this.parsear<T>(
      await this.generar(instrucciones, contenido, esquema, null, { ...opciones, maximoTokens: 4096 }),
    );
  }

  // ---------- Internos ----------

  /** Llama a Gemini con timeout. Devuelve el texto o null si algo falla. */
  private async generar(
    instrucciones: string,
    contenido: string,
    esquemaJson?: Record<string, unknown>,
    adjunto?: { inlineData: { mimeType: string; data: string } } | null,
    { temperatura = 0.4, maximoTokens = 1024, razonamiento = ThinkingLevel.LOW } = {},
  ): Promise<string | null> {
    if (!this.cliente) return null;

    const control = new AbortController();
    const limite = adjunto ? TIEMPO_MAXIMO_CON_IMAGEN_MS : TIEMPO_MAXIMO_MS;
    const temporizador = setTimeout(() => control.abort(), limite);
    try {
      const respuesta = await this.cliente.models.generateContent({
        model: this.modelo,
        contents: [{ role: 'user', parts: adjunto ? [{ text: contenido }, adjunto] : [{ text: contenido }] }],
        config: {
          systemInstruction: instrucciones,
          temperature: temperatura,
          maxOutputTokens: maximoTokens,
          thinkingConfig: { thinkingLevel: razonamiento },
          abortSignal: control.signal,
          ...(esquemaJson
            ? { responseMimeType: 'application/json', responseJsonSchema: esquemaJson }
            : {}),
        },
      });
      return respuesta.text ?? null;
    } catch (error) {
      this.logger.warn(`Gemini no respondió: ${(error as Error).message}`);
      return null;
    } finally {
      clearTimeout(temporizador);
    }
  }

  private parsear<T>(texto: string | null): T | null {
    if (!texto) return null;
    try {
      return JSON.parse(texto) as T;
    } catch {
      this.logger.warn('Gemini devolvió un JSON inválido.');
      return null;
    }
  }

  private crearCliente(
    proyecto: string | undefined,
    region: string,
    credenciales: string | undefined,
  ): GoogleGenAI | null {
    if (!proyecto) {
      this.logger.warn('IA desactivada: falta GOOGLE_CLOUD_PROJECT. Se usarán ayudas predefinidas.');
      return null;
    }
    const archivo = credenciales ? resolve(credenciales) : undefined;
    if (archivo && !existsSync(archivo)) {
      this.logger.warn(
        `IA desactivada: no existe el archivo de credenciales ${archivo}. ` +
          'Guarda ahí el JSON de la cuenta de servicio, o deja GOOGLE_APPLICATION_CREDENTIALS vacío ' +
          'y ejecuta "gcloud auth application-default login".',
      );
      return null;
    }
    this.logger.log(`IA activa: Gemini (${this.modelo}) en Vertex AI, proyecto ${proyecto}, ${region}.`);
    return new GoogleGenAI({
      vertexai: true,
      project: proyecto,
      location: region,
      // Sin archivo explícito, se usan las credenciales por defecto (gcloud auth application-default login).
      googleAuthOptions: archivo ? { keyFile: archivo } : undefined,
    });
  }
}
