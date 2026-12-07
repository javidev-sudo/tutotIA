// Tipos compartidos entre módulos (espejo de backend/src/common/enums).

export type Rol = 'estudiante' | 'docente'
export type NivelEducativo = 'secundaria' | 'universidad'
export type Dificultad = 'facil' | 'medio' | 'dificil'

export const ETIQUETA_DIFICULTAD: Record<Dificultad, string> = {
  facil: 'Fácil',
  medio: 'Medio',
  dificil: 'Difícil',
}
