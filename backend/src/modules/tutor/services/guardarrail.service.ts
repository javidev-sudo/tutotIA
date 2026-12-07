import { Injectable } from '@nestjs/common';
import { normalizarTexto } from '../../../common/utils/texto.js';
import type { SolucionEjercicio } from '../../contenido/entities/ejercicio.entity.js';
import { NivelAyuda } from '../entities/ayuda-solicitada.entity.js';

/**
 * CU15: impide que un mensaje revele la respuesta final antes del nivel permitido.
 * Se aplica a TODO mensaje dirigido al estudiante (IA o predefinido).
 */
@Injectable()
export class GuardarrailService {
  revelaSolucion(mensaje: string, solucion: SolucionEjercicio, nivel: NivelAyuda): boolean {
    if (nivel >= NivelAyuda.EXPLICACION) return false;
    if (solucion.valor === undefined) return false;

    if (typeof solucion.valor === 'number') {
      // Busca el número como término aislado (ej. "13" pero no "130" ni "2.13").
      const numero = String(solucion.valor).replace('.', '[.,]');
      return new RegExp(`(^|[^\\d.,])${numero}(?![\\d]|[.,]\\d)`).test(mensaje);
    }

    const valor = normalizarTexto(solucion.valor);
    if (!valor) return false;
    // Como palabra o frase completa: "pera" no debe coincidir dentro de "operador".
    const escapado = valor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escapado}($|[^a-z0-9])`).test(normalizarTexto(mensaje));
  }
}
