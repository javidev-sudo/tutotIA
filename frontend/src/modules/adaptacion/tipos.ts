// M5 Adaptación y Perfil: espejo de /api/adaptacion
import type { Ejercicio, Tema } from '../contenido/tipos'
import type { Dificultad } from '../../shared/tipos'

export interface SiguienteEjercicio {
  dificultadSugerida: Dificultad
  ejercicio: Ejercicio | null
  /** CU20: el ejercicio es un refuerzo para un error que se repite. */
  refuerzo: { codigo: string; nombre: string } | null
}

export interface PerfilTema {
  id: number
  tema: Tema
  dificultadActual: Dificultad
  aciertos: number
  fallos: number
  ayudasUsadas: number
  aciertosSeguidosSinAyuda: number
  fallosSeguidos: number
  actualizadoEn: string
}
