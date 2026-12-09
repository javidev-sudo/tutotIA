import { GraduationCap, School } from 'lucide-react'
import type { NivelEducativo } from '../../../shared/tipos'
import { Aviso } from '../../../shared/ui/componentes'
import { useActualizarNivel } from '../api'

const NIVELES: { valor: NivelEducativo; etiqueta: string; detalle: string; Icono: typeof School }[] = [
  { valor: 'secundaria', etiqueta: 'Secundaria', detalle: 'Colegio', Icono: School },
  { valor: 'universidad', etiqueta: 'Universidad', detalle: 'Primeros semestres', Icono: GraduationCap },
]

/** CU3: el estudiante elige su nivel educativo la primera vez que ingresa. */
export function ElegirNivel({ nombre }: { nombre: string }) {
  const actualizar = useActualizarNivel()

  return (
    <div className="contenedor contenedor--angosto">
      <div className="encabezado__textos">
        <h1>¡Hola, {nombre}! 👋</h1>
        <p className="encabezado__sub">¿En qué nivel estudias? Así ajustamos los ejercicios para ti.</p>
      </div>
      <div className="opciones-nivel">
        {NIVELES.map(({ valor, etiqueta, detalle, Icono }) => (
          <button
            key={valor}
            type="button"
            className="opcion-nivel"
            disabled={actualizar.isPending}
            onClick={() => actualizar.mutate(valor)}
          >
            <span className="icono-materia" aria-hidden="true" style={{ color: 'var(--color-identidad)' }}>
              <Icono size={26} />
            </span>
            <strong>{etiqueta}</strong>
            <span>{detalle}</span>
          </button>
        ))}
      </div>
      {actualizar.error && <Aviso tipo="error">{actualizar.error.message}</Aviso>}
    </div>
  )
}
