import { BookOpen, CircleQuestionMark, Lightbulb, type LucideIcon } from 'lucide-react'
import { Aviso, Boton, TextoConCodigo } from '../../../shared/ui/componentes'
import { useHistorialAyuda, useSolicitarAyuda } from '../api'
import { ETIQUETA_AYUDA, type NivelAyuda, type TipoAyuda } from '../tipos'

const TIPO_POR_NIVEL: Record<NivelAyuda, TipoAyuda> = { 1: 'pista', 2: 'pregunta', 3: 'explicacion' }
const ICONO_POR_NIVEL: Record<NivelAyuda, LucideIcon> = { 1: Lightbulb, 2: CircleQuestionMark, 3: BookOpen }

/** CU13–CU14: botón "Necesito ayuda" con la escalera pista → pregunta → explicación. */
export function PanelAyuda({ ejercicioId, borrador }: { ejercicioId: number; borrador: string }) {
  const { data: ayudas } = useHistorialAyuda(ejercicioId)
  const solicitar = useSolicitarAyuda()
  const nivelActual = ayudas?.at(-1)?.nivel ?? 0
  const llegoAlFinal = nivelActual === 3
  const siguiente = Math.min(nivelActual + 1, 3) as NivelAyuda

  return (
    <section className="tarjeta" aria-labelledby="titulo-ayuda">
      <h2 id="titulo-ayuda" className="tarjeta__titulo">
        <Lightbulb size={20} aria-hidden="true" style={{ color: 'var(--color-accion)' }} />
        Ayuda paso a paso
      </h2>

      <ol className="escalera" aria-label="Nivel de ayuda">
        {([1, 2, 3] as NivelAyuda[]).map((n) => {
          const Icono = ICONO_POR_NIVEL[n]
          return (
            <li key={n} className={n <= nivelActual ? 'alcanzado' : ''} aria-current={n === nivelActual ? 'step' : undefined}>
              <Icono size={18} aria-hidden="true" />
              {ETIQUETA_AYUDA[TIPO_POR_NIVEL[n]]}
            </li>
          )
        })}
      </ol>

      <div className="pila" style={{ gap: 'var(--esp-3)' }}>
        {ayudas?.map((a) => {
          const Icono = ICONO_POR_NIVEL[a.nivel]
          return (
            <div key={a.id} className={`ayuda-item ayuda-item--${TIPO_POR_NIVEL[a.nivel]}`}>
              <span className="ayuda-item__tipo">
                <Icono size={14} aria-hidden="true" /> {ETIQUETA_AYUDA[TIPO_POR_NIVEL[a.nivel]]}
              </span>
              <p>
                <TextoConCodigo texto={a.mensaje} />
              </p>
            </div>
          )
        })}

        {solicitar.error && <Aviso tipo="error">{solicitar.error.message}</Aviso>}
        {!llegoAlFinal && (
          <Boton
            variante="secundario"
            bloque
            icono={ICONO_POR_NIVEL[siguiente]}
            cargando={solicitar.isPending}
            onClick={() => solicitar.mutate({ ejercicioId, borrador: borrador.trim() || undefined })}
          >
            {solicitar.isPending
              ? 'Pensando una ayuda…'
              : nivelActual === 0
                ? 'Necesito una pista'
                : `Necesito más ayuda`}
          </Boton>
        )}
        {nivelActual === 2 && (
          <p className="texto-suave">La explicación completa aparece después de que intentes responder.</p>
        )}
      </div>
    </section>
  )
}
