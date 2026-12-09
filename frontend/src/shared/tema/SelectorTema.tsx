import { Monitor, Moon, Sun } from 'lucide-react'
import { useTema, type PreferenciaTema } from './tema'

const OPCIONES: { valor: PreferenciaTema; etiqueta: string; Icono: typeof Sun }[] = [
  { valor: 'claro', etiqueta: 'Claro', Icono: Sun },
  { valor: 'oscuro', etiqueta: 'Oscuro', Icono: Moon },
  { valor: 'automatico', etiqueta: 'Automático', Icono: Monitor },
]

/** Selector de apariencia: claro, oscuro o según el sistema operativo. */
export function SelectorTema({ soloIconos = false }: { soloIconos?: boolean }) {
  const { preferencia, cambiarTema } = useTema()
  return (
    <div className="segmentado" role="group" aria-label="Apariencia">
      {OPCIONES.map(({ valor, etiqueta, Icono }) => (
        <button
          key={valor}
          type="button"
          aria-pressed={preferencia === valor}
          aria-label={soloIconos ? etiqueta : undefined}
          title={etiqueta}
          onClick={() => cambiarTema(valor)}
        >
          <Icono size={16} aria-hidden="true" />
          {!soloIconos && etiqueta}
        </button>
      ))}
    </div>
  )
}

/** Botón compacto para la cabecera móvil: alterna claro ↔ oscuro. */
export function BotonTema() {
  const { aplicado, cambiarTema } = useTema()
  const siguiente = aplicado === 'oscuro' ? 'claro' : 'oscuro'
  return (
    <button
      type="button"
      className="boton-icono"
      onClick={() => cambiarTema(siguiente)}
      aria-label={`Cambiar a modo ${siguiente}`}
      title={`Cambiar a modo ${siguiente}`}
    >
      {aplicado === 'oscuro' ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  )
}
