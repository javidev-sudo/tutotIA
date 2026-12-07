// M1 Acceso y Usuarios — CU1–CU4
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, guardarToken } from '../../shared/api/cliente'
import type { NivelEducativo } from '../../shared/tipos'
import type { Aula, RespuestaSesion, UsuarioSesion } from './tipos'

function useAbrirSesion<D>(ruta: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (datos: D) => api.post<RespuestaSesion>(ruta, datos),
    onSuccess: ({ token }) => {
      guardarToken(token)
      void qc.invalidateQueries()
    },
  })
}

/** CU1 */
export const useIngresoEstudiante = () =>
  useAbrirSesion<{ codigoAula: string; nombre: string }>('/auth/estudiantes/ingreso')

export const useRegistroDocente = () =>
  useAbrirSesion<{ nombre: string; usuario: string; clave: string }>('/auth/docentes/registro')

export const useIngresoDocente = () =>
  useAbrirSesion<{ usuario: string; clave: string }>('/auth/docentes/ingreso')

export function useYo(habilitado = true) {
  return useQuery({
    queryKey: ['auth', 'yo'],
    queryFn: () => api.get<UsuarioSesion>('/auth/yo'),
    retry: false,
    enabled: habilitado,
  })
}

/** CU3 */
export function useActualizarNivel() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (nivelEducativo: NivelEducativo) => api.patch('/auth/yo/nivel', { nivelEducativo }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['auth', 'yo'] }),
  })
}

export function useSalir() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => api.post('/auth/salir'),
    onSettled: () => {
      guardarToken(null)
      qc.clear()
    },
  })
}

/** CU2 */
export function useAulas() {
  return useQuery({ queryKey: ['auth', 'aulas'], queryFn: () => api.get<Aula[]>('/auth/aulas') })
}

/** CU2 */
export function useCrearAula() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (nombre: string) => api.post<Aula>('/auth/aulas', { nombre }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['auth', 'aulas'] }),
  })
}
