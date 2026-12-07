import { useHistorialAyuda, useSolicitarAyuda } from '../api'
import { ETIQUETA_AYUDA, type NivelAyuda, type TipoAyuda } from '../tipos'

const TIPO_POR_NIVEL: Record<NivelAyuda, TipoAyuda> = { 1: 'pista', 2: 'pregunta', 3: 'explicacion' }

/** CU13–CU14: botón "Necesito ayuda" con la escalera pista → pregunta → explicación. */
export function PanelAyuda({ ejercicioId, borrador }: { ejercicioId: number; borrador: string }) {
  const { data: ayudas } = useHistorialAyuda(ejercicioId)
  const solicitar = useSolicitarAyuda()
  const ultima = ayudas?.at(-1)
  const nivelActual = ultima?.nivel ?? 0
  const llegoAlFinal = nivelActual === 3

  return (
    <section className="tarjeta ayuda" aria-label="Ayuda del tutor">
      <div className="ayuda-cabecera">
        <h2>Ayuda</h2>
        <ol className="escalera" aria-label="Nivel de ayuda">
          {([1, 2, 3] as NivelAyuda[]).map((n) => (
            <li key={n} className={n <= nivelActual ? 'alcanzado' : ''}>
              {ETIQUETA_AYUDA[TIPO_POR_NIVEL[n]]}
            </li>
          ))}
        </ol>
      </div>

      {ayudas?.map((a) => (
        <div key={a.id} className={`ayuda-item ayuda-${TIPO_POR_NIVEL[a.nivel]}`}>
          <span className="chip">{ETIQUETA_AYUDA[TIPO_POR_NIVEL[a.nivel]]}</span>
          <p>{a.mensaje}</p>
        </div>
      ))}

      {solicitar.error && <p className="estado-error">{solicitar.error.message}</p>}
      {!llegoAlFinal && (
        <button
          disabled={solicitar.isPending}
          onClick={() => solicitar.mutate({ ejercicioId, borrador: borrador.trim() || undefined })}
        >
          {solicitar.isPending ? 'Pensando una ayuda…' : nivelActual === 0 ? 'Necesito ayuda' : 'Necesito más ayuda'}
        </button>
      )}
      {nivelActual === 2 && (
        <p className="ayuda-campo">La explicación completa se muestra después de que intentes responder.</p>
      )}
    </section>
  )
}
