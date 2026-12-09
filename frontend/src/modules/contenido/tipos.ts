// M2 Contenido: espejo de /api/contenido (sin solución, pasos ni pistas).
import type { Dificultad, NivelEducativo } from '../../shared/tipos'

export { ETIQUETA_DIFICULTAD, type Dificultad } from '../../shared/tipos'

export type TipoRespuesta = 'numerica' | 'texto' | 'codigo'

export interface Materia {
  id: number
  slug: string
  nombre: string
  temas?: Tema[]
}

export interface Tema {
  id: number
  slug: string
  nombre: string
  materia?: Materia
}

export interface Ejercicio {
  id: number
  enunciado: string
  dificultad: Dificultad
  nivelEducativo: NivelEducativo
  tipoRespuesta: TipoRespuesta
  /** CU22: creado por la IA para este estudiante. */
  generadoPorIa: boolean
  tema: Tema
}
