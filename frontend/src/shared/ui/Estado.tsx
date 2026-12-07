import type { ReactNode } from 'react'

/** Muestra carga / error / vacío de forma uniforme antes del contenido. */
export function Estado({
  cargando,
  error,
  vacio,
  children,
}: {
  cargando: boolean
  error: Error | null
  vacio?: boolean
  children: ReactNode
}) {
  if (cargando) return <p className="estado">Cargando…</p>
  if (error) return <p className="estado estado-error">{error.message}</p>
  if (vacio) return <p className="estado">No hay elementos para mostrar.</p>
  return children
}
