// M3 Práctica y Evaluación — CU9–CU12
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../shared/api/cliente'
import type { Intento, ProgresoMateria, ResultadoIntento } from './tipos'

/** CU9–CU11 */
export function useRegistrarIntento() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (datos: { ejercicioId: number; respuesta: string; duracionSeg?: number }) =>
      api.post<ResultadoIntento>('/practica/intentos', datos),
    onSuccess: (_r, { ejercicioId }) => {
      void qc.invalidateQueries({ queryKey: ['practica'] })
      void qc.invalidateQueries({ queryKey: ['adaptacion'] })
      void qc.invalidateQueries({ queryKey: ['tutor', 'historial', ejercicioId] })
    },
  })
}

export function useIntentos(ejercicioId: number) {
  return useQuery({
    queryKey: ['practica', 'intentos', ejercicioId],
    queryFn: () => api.get<Intento[]>(`/practica/ejercicios/${ejercicioId}/intentos`),
  })
}

/** CU12 */
export function useProgreso() {
  return useQuery({
    queryKey: ['practica', 'progreso'],
    queryFn: () => api.get<ProgresoMateria[]>('/practica/progreso'),
  })
}
