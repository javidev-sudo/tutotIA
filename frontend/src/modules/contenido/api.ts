// M2 Contenido — CU5–CU8
import { useQuery } from '@tanstack/react-query'
import { api } from '../../shared/api/cliente'
import type { Dificultad, Ejercicio, Materia } from './tipos'

export function useMaterias() {
  return useQuery({
    queryKey: ['contenido', 'materias'],
    queryFn: () => api.get<Materia[]>('/contenido/materias'),
  })
}

export function useEjercicios(filtro: { materia?: string; dificultad?: Dificultad }) {
  return useQuery({
    queryKey: ['contenido', 'ejercicios', filtro],
    queryFn: () => api.get<Ejercicio[]>('/contenido/ejercicios', filtro),
  })
}

export function useEjercicio(id: number) {
  return useQuery({
    queryKey: ['contenido', 'ejercicio', id],
    queryFn: () => api.get<Ejercicio>(`/contenido/ejercicios/${id}`),
  })
}
