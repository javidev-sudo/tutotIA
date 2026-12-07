// M5 Adaptación y Perfil — CU18–CU22
import { useQuery } from '@tanstack/react-query'
import { api } from '../../shared/api/cliente'
import type { PerfilTema, SiguienteEjercicio } from './tipos'

/** CU21 */
export function useSiguienteEjercicio(materia: string) {
  return useQuery({
    queryKey: ['adaptacion', 'siguiente', materia],
    queryFn: () => api.get<SiguienteEjercicio>('/adaptacion/siguiente', { materia }),
  })
}

/** CU18 */
export function usePerfil() {
  return useQuery({
    queryKey: ['adaptacion', 'perfil'],
    queryFn: () => api.get<PerfilTema[]>('/adaptacion/perfil'),
  })
}

/** CU21: consulta puntual del siguiente ejercicio (para el botón "Siguiente ejercicio"). */
export function obtenerSiguienteEjercicio(materia: string) {
  return api.get<SiguienteEjercicio>('/adaptacion/siguiente', { materia })
}
