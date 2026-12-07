// M4 Tutor IA — CU13–CU17
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../shared/api/cliente'
import type { AyudaHistorial, MensajeChat, RespuestaAyuda } from './tipos'

/** CU13–CU14: botón "Necesito ayuda". */
export function useSolicitarAyuda() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (datos: { ejercicioId: number; borrador?: string }) =>
      api.post<RespuestaAyuda>('/tutor/ayuda', datos),
    onSuccess: (_r, { ejercicioId }) =>
      qc.invalidateQueries({ queryKey: ['tutor', 'historial', ejercicioId] }),
  })
}

export function useHistorialAyuda(ejercicioId: number) {
  return useQuery({
    queryKey: ['tutor', 'historial', ejercicioId],
    queryFn: () => api.get<AyudaHistorial[]>(`/tutor/ejercicios/${ejercicioId}/historial`),
  })
}

/** CU16: conversación con el tutor en un ejercicio. */
export function useChat(ejercicioId: number) {
  return useQuery({
    queryKey: ['tutor', 'chat', ejercicioId],
    queryFn: () => api.get<MensajeChat[]>(`/tutor/ejercicios/${ejercicioId}/chat`),
  })
}

/** CU16–CU17: enviar un mensaje al tutor, con una foto del procedimiento opcional. */
export function useEnviarMensaje() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ ejercicioId, mensaje, imagen }: { ejercicioId: number; mensaje: string; imagen?: Blob }) => {
      if (!imagen) return api.post<MensajeChat & { pideSolucion: boolean }>('/tutor/chat', { ejercicioId, mensaje })
      const formulario = new FormData()
      formulario.append('ejercicioId', String(ejercicioId))
      if (mensaje) formulario.append('mensaje', mensaje)
      formulario.append('imagen', imagen, 'procedimiento.jpg')
      return api.post<MensajeChat & { pideSolucion: boolean }>('/tutor/chat', formulario)
    },
    onSuccess: (_r, { ejercicioId }) =>
      qc.invalidateQueries({ queryKey: ['tutor', 'chat', ejercicioId] }),
  })
}

/** CU16: foto adjunta a un mensaje (se descarga con la sesión y se muestra como URL local). */
export function useImagenMensaje(mensajeId: number) {
  return useQuery({
    queryKey: ['tutor', 'imagen', mensajeId],
    queryFn: async () => URL.createObjectURL(await api.blob(`/tutor/mensajes/${mensajeId}/imagen`)),
    staleTime: Infinity,
    gcTime: 5 * 60_000,
  })
}
