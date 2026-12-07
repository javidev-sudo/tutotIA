import { NivelAyuda } from '../entities/ayuda-solicitada.entity.js';

/**
 * CU14: reglas puras de la escalera de ayuda (sin BD, fáciles de probar).
 * - Cada solicitud sube un nivel: pista → pregunta orientadora → explicación.
 * - La explicación (que puede incluir el resultado) solo se da si el estudiante
 *   ya intentó responder al menos una vez; si no, se queda en la pregunta.
 */
export function calcularNivelSiguiente(ayudasPrevias: number, intentosPrevios: number): NivelAyuda {
  const siguiente = Math.min(ayudasPrevias + 1, NivelAyuda.EXPLICACION) as NivelAyuda;
  if (siguiente === NivelAyuda.EXPLICACION && intentosPrevios === 0) {
    return NivelAyuda.PREGUNTA;
  }
  return siguiente;
}

export const TIPO_AYUDA: Record<NivelAyuda, 'pista' | 'pregunta' | 'explicacion'> = {
  [NivelAyuda.PISTA]: 'pista',
  [NivelAyuda.PREGUNTA]: 'pregunta',
  [NivelAyuda.EXPLICACION]: 'explicacion',
};

/** Mensaje pre-redactado para cada nivel (fallback cuando la IA no está disponible). */
export function ayudaPredefinida(
  nivel: NivelAyuda,
  datos: { pistas: string[]; pasos: string[] },
  intentosPrevios: number,
): string {
  switch (nivel) {
    case NivelAyuda.PISTA:
      return datos.pistas[0] ?? 'Relee el enunciado: ¿qué datos tienes y qué te piden?';
    case NivelAyuda.PREGUNTA:
      if (intentosPrevios === 0 && datos.pistas.length < 2) {
        return 'Intenta una respuesta, aunque no estés seguro. Con tu intento podré orientarte mejor.';
      }
      return datos.pistas[1] ?? '¿Qué paso harías primero? Escríbelo y revisémoslo juntos.';
    case NivelAyuda.EXPLICACION:
      return datos.pasos.length
        ? `Revisemos el procedimiento paso a paso:\n${datos.pasos.map((p, i) => `${i + 1}. ${p}`).join('\n')}`
        : 'Revisemos el procedimiento con tu docente.';
  }
}
