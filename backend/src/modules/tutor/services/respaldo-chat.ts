/**
 * CU16–CU17: respuestas de respaldo del chat cuando la IA no está disponible
 * o su mensaje fue bloqueado por el guardarraíl. Funciones puras (fáciles de probar).
 */

const PEDIDO_SOLUCION =
  /\b(dame|dime|pasame|pásame)\b.*\b(respuesta|soluci[oó]n|resultado)\b|\bcu[aá]nto\s+(da|es|sale|vale)\b|\bresu[eé]lve(lo|me)?\b|\bcu[aá]l\s+es\s+(la\s+)?(respuesta|soluci[oó]n|resultado)\b/i;

/** Detecta si el estudiante está pidiendo la solución directa. */
export function detectarPedidoSolucion(mensaje: string): boolean {
  return PEDIDO_SOLUCION.test(mensaje);
}

const PREGUNTAS_GENERICAS = [
  '¿Qué datos te da el enunciado y qué te pide encontrar?',
  '¿Cuál sería el primer paso que harías? Escríbelo y lo revisamos juntos.',
  'Revisa tu último paso: ¿hiciste la misma operación en ambos lados?',
];

/** Elige una orientación del banco que el tutor aún no haya dado. */
export function respuestaRespaldo(
  pistas: string[],
  mensajesPreviosDelTutor: string[],
  pideSolucion: boolean,
): string {
  const yaDichos = new Set(mensajesPreviosDelTutor.map((m) => m.trim()));
  const candidatas = [...pistas, ...PREGUNTAS_GENERICAS];
  const orientacion =
    candidatas.find((c) => ![...yaDichos].some((d) => d.includes(c))) ??
    PREGUNTAS_GENERICAS[PREGUNTAS_GENERICAS.length - 1];

  return pideSolucion
    ? `No puedo darte la respuesta directa, pero sí ayudarte a encontrarla. ${orientacion}`
    : orientacion;
}
