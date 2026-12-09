import { ThinkingLevel } from '@google/genai';
import { Injectable, Logger } from '@nestjs/common';
import { Dificultad, NivelEducativo } from '../../../common/enums/index.js';
import { ContenidoService } from '../../contenido/contenido.service.js';
import { TipoRespuesta, type Ejercicio } from '../../contenido/entities/ejercicio.entity.js';
import type { Tema } from '../../contenido/entities/tema.entity.js';
import { EjecutorJavaService } from '../../practica/services/ejecutor-java.service.js';
import { NivelAyuda } from '../../tutor/entities/ayuda-solicitada.entity.js';
import { GuardarrailService } from '../../tutor/services/guardarrail.service.js';
import { IaService } from '../../tutor/services/ia.service.js';
import {
  ESQUEMA_PROPUESTA,
  ESQUEMA_RESOLUCION,
  INSTRUCCIONES_GENERAR,
  INSTRUCCIONES_GENERAR_JAVA,
  INSTRUCCIONES_RESOLVER,
  motivoDeRechazo,
  toleranciaPara,
  type PropuestaEjercicio,
} from './propuesta-ejercicio.js';

export interface PedidoGeneracion {
  estudianteId: number;
  materiaSlug: string;
  tema: Tema;
  dificultad: Dificultad;
  nivel: NivelEducativo;
  /** CU20: error que el estudiante repite y conviene trabajar. */
  errorATrabajar: { codigo: string; nombre: string } | null;
}

const INTENTOS = 2;
/** No se empieza otro intento si ya pasó este tiempo: es mejor dar uno del banco que hacer esperar. */
const LIMITE_REINTENTO_MS = 15_000;
/** Evita un gasto excesivo de IA si alguien pulsa el botón sin parar. */
const MAXIMO_POR_DIA = 40;

const CONTEXTOS = [
  'el mercado o una feria', 'el transporte en micro', 'un partido de fútbol', 'la cocina y la comida cruceña',
  'un viaje por Bolivia', 'el colegio', 'un emprendimiento', 'la música', 'el campo y la agricultura', 'los videojuegos',
];

/**
 * CU22: crea un ejercicio nuevo para un estudiante y comprueba la respuesta antes de mostrarlo.
 * - Java: se ejecuta el código en el contenedor y la salida real debe coincidir.
 * - Matemática y Física: otra consulta a la IA lo resuelve SIN ver la respuesta y deben coincidir.
 * Devuelve null si no logra uno confiable; quien llama usa entonces el banco de ejercicios.
 */
@Injectable()
export class GeneradorEjerciciosService {
  private readonly logger = new Logger(GeneradorEjerciciosService.name);

  constructor(
    private readonly contenido: ContenidoService,
    private readonly ia: IaService,
    private readonly guardarrail: GuardarrailService,
    private readonly ejecutorJava: EjecutorJavaService,
  ) {}

  async generar(pedido: PedidoGeneracion): Promise<Ejercicio | null> {
    if (!this.ia.estaDisponible()) return null;
    if ((await this.contenido.contarGeneradosHoy(pedido.estudianteId)) >= MAXIMO_POR_DIA) return null;

    const inicio = Date.now();
    const esJava = pedido.materiaSlug === 'programacion';
    // Sin Docker no se puede comprobar el código: se usa el banco sin hacer esperar.
    if (esJava && !(await this.ejecutorJava.estaDisponible())) return null;
    const [errores, yaVistos] = await Promise.all([
      this.contenido.tiposDeError(pedido.materiaSlug),
      this.contenido.enunciadosConocidos(pedido.estudianteId, pedido.tema.id),
    ]);
    const codigosValidos = errores.map((e) => e.codigo);

    for (let intento = 1; intento <= INTENTOS; intento++) {
      if (intento > 1 && Date.now() - inicio > LIMITE_REINTENTO_MS) break;

      const propuesta = await this.ia.generarJson<PropuestaEjercicio>(
        esJava ? INSTRUCCIONES_GENERAR_JAVA : INSTRUCCIONES_GENERAR,
        this.describirPedido(pedido, errores, yaVistos, esJava),
        ESQUEMA_PROPUESTA,
        // Se escribe rápido porque la respuesta se comprueba aparte.
        { temperatura: 1, razonamiento: ThinkingLevel.MINIMAL },
      );
      const motivo =
        motivoDeRechazo(propuesta, {
          codigosValidos,
          yaVistos,
          esJava,
          revela: (texto, valor) => this.guardarrail.revelaSolucion(texto, { valor }, NivelAyuda.PREGUNTA),
        }) ?? (await this.comprobarRespuesta(propuesta!, esJava));
      if (motivo) {
        this.logger.warn(`Ejercicio descartado (${pedido.tema.slug}, intento ${intento}): ${motivo}.`);
        continue;
      }

      const p = propuesta!;
      return this.contenido.guardarGenerado(pedido.estudianteId, {
        enunciado: esJava
          ? `¿Qué número imprime este código en Java?\n\n${p.enunciado.trim()}`
          : p.enunciado.trim(),
        dificultad: pedido.dificultad,
        nivelEducativo: pedido.nivel,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: {
          valor: p.respuesta,
          tolerancia: esJava ? 0 : toleranciaPara(p.respuesta),
          ...(p.unidad?.trim() ? { unidad: p.unidad.trim() } : {}),
        },
        pasos: p.pasos,
        pistas: p.pistas.slice(0, 2),
        tema: pedido.tema,
        erroresComunes: errores.filter((e) => p.errores.includes(e.codigo)),
      });
    }
    return null;
  }

  /** Devuelve null si la respuesta quedó confirmada, o el motivo del descarte. */
  private async comprobarRespuesta(p: PropuestaEjercicio, esJava: boolean): Promise<string | null> {
    if (esJava) {
      const salida = await this.ejecutorJava.obtenerSalida(p.enunciado);
      if (salida === null) return 'no se pudo ejecutar el código';
      return salida === String(p.respuesta) ? null : 'el código imprime otra cosa';
    }
    const r = await this.ia.generarJson<{ valido: boolean; respuesta: number }>(
      INSTRUCCIONES_RESOLVER,
      p.enunciado,
      ESQUEMA_RESOLUCION,
      { temperatura: 0, razonamiento: ThinkingLevel.LOW },
    );
    if (!r || typeof r.respuesta !== 'number') return 'no se pudo comprobar la respuesta';
    if (r.valido !== true) return 'el enunciado es ambiguo';
    return Math.abs(r.respuesta - p.respuesta) <= toleranciaPara(p.respuesta)
      ? null
      : 'la segunda resolución dio otro resultado';
  }

  private describirPedido(
    pedido: PedidoGeneracion,
    errores: { codigo: string; nombre: string }[],
    yaVistos: string[],
    esJava: boolean,
  ): string {
    return [
      `Tema: ${pedido.tema.nombre}`,
      `Dificultad: ${pedido.dificultad}`,
      `Nivel educativo: ${pedido.nivel}`,
      pedido.errorATrabajar
        ? `El estudiante repite este error: ${pedido.errorATrabajar.nombre} (${pedido.errorATrabajar.codigo}). Diseña el ejercicio para que lo practique.`
        : '',
      esJava ? '' : `Si el tema lo permite, ambiéntalo en: ${CONTEXTOS[Math.floor(Math.random() * CONTEXTOS.length)]}.`,
      `Códigos de error permitidos:\n${errores.map((e) => `- ${e.codigo}: ${e.nombre}`).join('\n')}`,
      yaVistos.length ? `No repitas ni copies estos ejercicios:\n${yaVistos.map((e) => `- ${e}`).join('\n')}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  }
}
