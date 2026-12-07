// M4 Tutor IA: espejo de /api/tutor

/** 1 = pista, 2 = pregunta orientadora, 3 = explicación del procedimiento. */
export type NivelAyuda = 1 | 2 | 3
export type TipoAyuda = 'pista' | 'pregunta' | 'explicacion'

export interface RespuestaAyuda {
  nivel: NivelAyuda
  tipo: TipoAyuda
  mensaje: string
  origen: 'ia' | 'predefinida'
  esUltimoNivel: boolean
}

export interface AyudaHistorial {
  id: number
  nivel: NivelAyuda
  mensaje: string
  origen: 'ia' | 'predefinida'
  creadoEn: string
}

export const ETIQUETA_AYUDA: Record<TipoAyuda, string> = {
  pista: 'Pista',
  pregunta: 'Pregunta orientadora',
  explicacion: 'Explicación',
}

/** CU16–CU17: mensaje del chat con el tutor. */
export interface MensajeChat {
  id: number
  rol: 'estudiante' | 'tutor'
  contenido: string
  origen: 'ia' | 'predefinida' | null
  /** El estudiante adjuntó una foto de su procedimiento. */
  tieneImagen: boolean
  creadoEn: string
}
