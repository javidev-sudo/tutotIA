import { normalizarTexto } from '../../../common/utils/texto.js';

/**
 * CU22: piezas puras para generar ejercicios con IA (sin llamadas externas).
 * Un ejercicio propuesto por la IA solo se muestra si pasa `motivoDeRechazo` y,
 * además, su respuesta se comprueba aparte (ver GeneradorEjerciciosService).
 */
export interface PropuestaEjercicio {
  /** Texto del problema. En programación es el fragmento de código Java. */
  enunciado: string;
  respuesta: number;
  unidad?: string;
  pasos: string[];
  pistas: string[];
  errores: string[];
}

export const ESQUEMA_PROPUESTA = {
  type: 'object',
  properties: {
    enunciado: { type: 'string' },
    respuesta: { type: 'number' },
    unidad: { type: 'string' },
    pasos: { type: 'array', items: { type: 'string' } },
    pistas: { type: 'array', items: { type: 'string' } },
    errores: { type: 'array', items: { type: 'string' } },
  },
  required: ['enunciado', 'respuesta', 'pasos', 'pistas', 'errores'],
};

export const ESQUEMA_RESOLUCION = {
  type: 'object',
  properties: { valido: { type: 'boolean' }, respuesta: { type: 'number' } },
  required: ['valido', 'respuesta'],
};

export const INSTRUCCIONES_GENERAR = `Eres un docente de Santa Cruz de la Sierra, Bolivia, que escribe ejercicios para practicar.
Crea UN ejercicio original y responde en JSON.

REGLAS:
- Español correcto, con todas sus tildes, y tratando de "tú".
- "enunciado": texto plano, claro y breve. Sin LaTeX, sin Markdown y sin la solución. Todos los datos necesarios deben estar ahí.
- Debe tener UNA sola respuesta numérica. Si hay dos soluciones, pide una de ellas (por ejemplo, la mayor).
- "respuesta": entero o decimal exacto con máximo 2 decimales. Ese número NO debe aparecer en el enunciado.
- Si la respuesta tiene unidad, el enunciado debe decir en qué unidad responder, y va también en "unidad".
- "pasos": de 2 a 4 pasos del procedimiento correcto.
- "pistas": exactamente 2. La primera es una idea; la segunda, una pregunta que lleve al siguiente paso. NUNCA contienen la respuesta.
- "errores": de 1 a 3 códigos de la lista que recibes, los más probables en este ejercicio.
- Dificultad "facil": 1 o 2 pasos. "medio": 2 o 3 pasos. "dificil": varios pasos o un razonamiento menos directo.`;

export const INSTRUCCIONES_GENERAR_JAVA = `${INSTRUCCIONES_GENERAR}

ESTE EJERCICIO ES DE JAVA, del tipo "¿qué número imprime este código?":
- "enunciado" contiene SOLO el fragmento de código Java que va dentro de main, con saltos de línea y sangría de 4 espacios.
- No incluyas clase, main, imports, comentarios, Scanner, números aleatorios ni fechas.
- Debe imprimir una sola línea con System.out.println y esa línea debe ser un número entero.
- Entre 3 y 12 líneas.`;

export const INSTRUCCIONES_RESOLVER = `Eres un revisor de ejercicios. Resuelve el ejercicio desde cero, con cuidado, y responde en JSON.
- "respuesta": el valor numérico correcto, en la unidad que pide el enunciado.
- "valido": false si faltan datos, es ambiguo, es contradictorio o tiene más de una respuesta posible; true en otro caso.`;

/** Devuelve por qué no se puede usar la propuesta, o null si es utilizable. */
export function motivoDeRechazo(
  p: PropuestaEjercicio | null,
  opciones: {
    codigosValidos: string[];
    yaVistos: string[];
    esJava: boolean;
    revela: (texto: string, valor: number) => boolean;
  },
): string | null {
  if (!p || typeof p.enunciado !== 'string' || typeof p.respuesta !== 'number') return 'formato inválido';
  if (![p.pasos, p.pistas, p.errores].every((l) => Array.isArray(l) && l.every((t) => typeof t === 'string'))) {
    return 'formato inválido';
  }
  const enunciado = p.enunciado.trim();
  if (enunciado.length < 10 || enunciado.length > 900) return 'longitud del enunciado';
  if (!opciones.esJava && /\$|\\|\*\*|`/.test(enunciado)) return 'formato LaTeX o Markdown';
  if (!Number.isFinite(p.respuesta) || Math.abs(p.respuesta) > 1_000_000) return 'respuesta fuera de rango';
  if (Math.abs(p.respuesta * 100 - Math.round(p.respuesta * 100)) > 1e-6) return 'demasiados decimales';
  if (opciones.esJava && !Number.isInteger(p.respuesta)) return 'la salida de Java no es entera';
  if (p.pasos.length < 2 || p.pistas.length < 2) return 'faltan pasos o pistas';
  if (!p.errores.some((c) => opciones.codigosValidos.includes(c))) return 'tipos de error desconocidos';
  if (opciones.revela(enunciado, p.respuesta)) return 'el enunciado contiene la respuesta';
  if (p.pistas.some((t) => opciones.revela(t, p.respuesta))) return 'una pista contiene la respuesta';
  const clave = normalizarTexto(enunciado);
  if (opciones.yaVistos.some((v) => normalizarTexto(v).includes(clave))) return 'ejercicio repetido';
  return null;
}

/** Margen aceptado: exacto para enteros, 0,5 % para decimales (redondeos). */
export function toleranciaPara(valor: number): number {
  return Number.isInteger(valor) ? 0.01 : Math.max(0.01, Math.abs(valor) * 0.005);
}
