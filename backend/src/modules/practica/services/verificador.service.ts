import { Injectable, NotImplementedException } from '@nestjs/common';
import { extraerNumero, normalizarTexto } from '../../../common/utils/texto.js';
import { TipoRespuesta, type Ejercicio } from '../../contenido/entities/ejercicio.entity.js';

export interface ResultadoVerificacion {
  correcto: boolean;
  /** Mensaje corto para el estudiante (nunca incluye la solución). */
  observacion: string | null;
}

/**
 * CU10: verificación determinista, sin IA, para no depender del LLM al decidir
 * si una respuesta es correcta.
 */
@Injectable()
export class VerificadorService {
  verificar(ejercicio: Ejercicio, respuesta: string): ResultadoVerificacion {
    const { solucion } = ejercicio;

    switch (ejercicio.tipoRespuesta) {
      case TipoRespuesta.NUMERICA: {
        const numero = extraerNumero(respuesta);
        if (numero === null) {
          return { correcto: false, observacion: 'Escribe un único valor numérico como respuesta.' };
        }
        const tolerancia = solucion.tolerancia ?? 1e-6;
        return {
          correcto: Math.abs(numero - Number(solucion.valor)) <= tolerancia,
          observacion: null,
        };
      }
      case TipoRespuesta.TEXTO:
        return {
          correcto: normalizarTexto(respuesta) === normalizarTexto(String(solucion.valor ?? '')),
          observacion: null,
        };
      case TipoRespuesta.CODIGO:
        // El código lo verifica EjecutorJavaService (contenedor Docker), no este servicio.
        throw new NotImplementedException(
          'La verificación de código aún no está disponible',
        );
    }
  }
}
