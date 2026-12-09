import { Inbox } from 'lucide-react'
import type { ReactNode } from 'react'
import { Aviso, EstadoVacio, Esqueleto } from './componentes'

/** Muestra carga (esqueleto), error o vacío de forma uniforme antes del contenido. */
export function Estado({
  cargando,
  error,
  vacio,
  textoVacio = 'No hay elementos para mostrar.',
  children,
}: {
  cargando: boolean
  error: Error | null
  vacio?: boolean
  textoVacio?: string
  children: ReactNode
}) {
  if (cargando) {
    return (
      <div className="pila" aria-busy="true" aria-label="Cargando">
        <Esqueleto alto={96} />
        <Esqueleto alto={96} />
      </div>
    )
  }
  if (error) return <Aviso tipo="error" titulo="No se pudo cargar">{error.message}</Aviso>
  if (vacio) return <EstadoVacio icono={Inbox} titulo={textoVacio} />
  return children
}
