// M6 Panel Docente y Analítica — CU23–CU26
import { useQuery } from '@tanstack/react-query'
import { api } from '../../shared/api/cliente'
import type { DificultadesAula, ResumenEstudiante } from './tipos'

/** CU23 */
export function useResumenAula(aulaId: number) {
  return useQuery({
    queryKey: ['docente', aulaId, 'resumen'],
    queryFn: () => api.get<ResumenEstudiante[]>(`/docente/aulas/${aulaId}/resumen`),
  })
}

/** CU24 */
export function useDificultadesAula(aulaId: number) {
  return useQuery({
    queryKey: ['docente', aulaId, 'dificultades'],
    queryFn: () => api.get<DificultadesAula>(`/docente/aulas/${aulaId}/dificultades`),
  })
}

/** CU25: descarga el reporte del aula en Excel (.xlsx). */
export async function descargarReporteExcel(aulaId: number, nombreAula: string) {
  const archivo = await api.blob(`/docente/aulas/${aulaId}/reporte-excel`)
  const slug =
    nombreAula
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'aula'
  const fecha = new Date().toLocaleDateString('sv-SE') // AAAA-MM-DD
  const url = URL.createObjectURL(archivo)
  const enlace = Object.assign(document.createElement('a'), { href: url, download: `reporte-${slug}-${fecha}.xlsx` })
  enlace.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
