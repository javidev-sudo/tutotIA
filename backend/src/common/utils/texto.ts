/** Normaliza texto para comparar respuestas: minúsculas, sin tildes, sin comillas ni espacios extra. */
export function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/["'`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extrae un número de una respuesta libre: "x = 4", "60 s", "1.5", "1,5".
 * Devuelve null si no encuentra exactamente un número.
 */
export function extraerNumero(texto: string): number | null {
  const coincidencias = texto.replace(/(\d),(\d)/g, '$1.$2').match(/-?\d+(\.\d+)?/g);
  if (!coincidencias || coincidencias.length !== 1) return null;
  return Number(coincidencias[0]);
}
