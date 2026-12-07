// M6 Panel Docente: espejo de /api/docente

export interface ResumenEstudiante {
  estudianteId: number
  nombre: string
  intentos: number
  correctos: number
  ejerciciosResueltos: number
  ayudas: number
}

export interface DificultadesAula {
  porTema: { tema: string; fallos: number; intentos: number }[]
  porNivelAyuda: { nivel: 1 | 2 | 3; cantidad: number }[]
  porTipoError: { tipoError: string; cantidad: number }[]
}
