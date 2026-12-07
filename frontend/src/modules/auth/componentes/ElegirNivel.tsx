import type { NivelEducativo } from '../../../shared/tipos'
import { useActualizarNivel } from '../api'

const NIVELES: { valor: NivelEducativo; etiqueta: string; detalle: string }[] = [
  { valor: 'secundaria', etiqueta: 'Secundaria', detalle: 'Colegio' },
  { valor: 'universidad', etiqueta: 'Universidad', detalle: 'Primeros semestres' },
]

/** CU3: el estudiante elige su nivel educativo la primera vez que ingresa. */
export function ElegirNivel({ nombre }: { nombre: string }) {
  const actualizar = useActualizarNivel()

  return (
    <section className="ingreso">
      <h1>¡Hola, {nombre}!</h1>
      <p className="subtitulo">¿En qué nivel estudias?</p>
      <div className="rejilla">
        {NIVELES.map((n) => (
          <button
            key={n.valor}
            className="tarjeta opcion"
            disabled={actualizar.isPending}
            onClick={() => actualizar.mutate(n.valor)}
          >
            <strong>{n.etiqueta}</strong>
            <span>{n.detalle}</span>
          </button>
        ))}
      </div>
      {actualizar.error && <p className="estado-error">{actualizar.error.message}</p>}
    </section>
  )
}
