// M3 Práctica y Evaluación: espejo de /api/practica

export interface ResultadoIntento {
  intentoId: number
  correcto: boolean
  observacion: string | null
  /** CU10: resultado de cada caso de prueba (solo en ejercicios de código). */
  casos?: { entrada: string; esperado: string; obtenido: string | null; correcto: boolean }[]
  /** CU11: tipo de error detectado por la IA (null si no se pudo determinar). */
  tipoError: { codigo: string; nombre: string } | null
  mensaje: string
}

export interface Intento {
  id: number
  respuesta: string
  correcto: boolean
  nivelAyudaUsado: number
  duracionSeg: number | null
  creadoEn: string
}

export interface ProgresoMateria {
  materia: string
  nombre: string
  intentos: number
  correctos: number
  ejerciciosResueltos: number
}
