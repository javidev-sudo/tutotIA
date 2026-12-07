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

/** CU25: descarga el CSV del aula. */
export async function descargarCsvAula(aulaId: number) {
  const csv = await api.get<string>(`/docente/aulas/${aulaId}/exportar`)
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const enlace = Object.assign(document.createElement('a'), { href: url, download: `aula-${aulaId}.csv` })
  enlace.click()
  URL.revokeObjectURL(url)
}
