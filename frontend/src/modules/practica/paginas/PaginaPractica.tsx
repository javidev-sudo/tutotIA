import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { Estado } from '../../../shared/ui/Estado'
import { obtenerSiguienteEjercicio } from '../../adaptacion/api'
import { useEjercicio } from '../../contenido/api'
import { ETIQUETA_DIFICULTAD } from '../../contenido/tipos'
import { ChatTutor } from '../../tutor/componentes/ChatTutor'
import { PanelAyuda } from '../../tutor/componentes/PanelAyuda'
import { useIntentos, useRegistrarIntento } from '../api'
import type { ResultadoIntento } from '../tipos'

/** CU9–CU14, CU16, CU21: resolver un ejercicio con ayuda del tutor. */
export function PaginaPractica() {
  const ejercicioId = Number(useParams().ejercicioId)
  const { data: ejercicio, isPending, error } = useEjercicio(ejercicioId)

  return (
    <Estado cargando={isPending} error={error}>
      {ejercicio && <Practica key={ejercicioId} ejercicioId={ejercicioId} ejercicio={ejercicio} />}
    </Estado>
  )
}

function Practica({
  ejercicioId,
  ejercicio,
}: {
  ejercicioId: number
  ejercicio: NonNullable<ReturnType<typeof useEjercicio>['data']>
}) {
  const navegar = useNavigate()
  const refuerzo = (useLocation().state as { refuerzo?: { nombre: string } | null } | null)?.refuerzo
  const registrar = useRegistrarIntento()
  const { data: intentos } = useIntentos(ejercicioId)
  const [respuesta, setRespuesta] = useState('')
  const [resultado, setResultado] = useState<ResultadoIntento | null>(null)
  const [buscandoSiguiente, setBuscandoSiguiente] = useState(false)
  const [avisoSiguiente, setAvisoSiguiente] = useState<string | null>(null)
  const inicio = useRef(Date.now())

  const materia = ejercicio.tema.materia?.slug ?? ''
  const esCodigo = ejercicio.tipoRespuesta === 'codigo'
  const yaResuelto = resultado?.correcto || intentos?.some((i) => i.correcto)

  useEffect(() => {
    inicio.current = Date.now()
  }, [ejercicioId])

  function enviar(e: FormEvent) {
    e.preventDefault()
    if (!respuesta.trim()) return
    registrar.mutate(
      {
        ejercicioId,
        respuesta: respuesta.trim(),
        duracionSeg: Math.max(1, Math.round((Date.now() - inicio.current) / 1000)),
      },
      { onSuccess: setResultado },
    )
  }

  /** CU21: pide al módulo de Adaptación el siguiente ejercicio recomendado. */
  async function irAlSiguiente() {
    setBuscandoSiguiente(true)
    setAvisoSiguiente(null)
    try {
      const { ejercicio: siguiente, refuerzo } = await obtenerSiguienteEjercicio(materia)
      if (siguiente) navegar(`/practica/${siguiente.id}`, { state: { refuerzo } })
      else setAvisoSiguiente('¡Resolviste todos los ejercicios de esta materia!')
    } catch (e) {
      setAvisoSiguiente((e as Error).message)
    } finally {
      setBuscandoSiguiente(false)
    }
  }

  return (
    <div className="practica">
      <Link to={`/materias/${materia}`} className="volver">
        ← {ejercicio.tema.materia?.nombre ?? 'Ejercicios'}
      </Link>

      {refuerzo && (
        <p className="tarjeta recomendado">
          <strong>Ejercicio de refuerzo:</strong> practiquemos para evitar el «{refuerzo.nombre}».
        </p>
      )}

      <section className="tarjeta">
        <div className="etiquetas">
          <span className={`chip chip-${ejercicio.dificultad}`}>{ETIQUETA_DIFICULTAD[ejercicio.dificultad]}</span>
          <span className="chip">{ejercicio.tema.nombre}</span>
        </div>
        <pre className="enunciado">{ejercicio.enunciado}</pre>

        <form className="formulario" onSubmit={enviar}>
          <label>
            Tu respuesta
            {esCodigo ? (
              <textarea
                className="codigo"
                value={respuesta}
                onChange={(e) => setRespuesta(e.target.value)}
                rows={8}
                spellCheck={false}
                placeholder={'static int sumaHasta(int n) {\n    // tu código\n}'}
              />
            ) : (
              <input
                value={respuesta}
                onChange={(e) => setRespuesta(e.target.value)}
                placeholder={ejercicio.tipoRespuesta === 'numerica' ? 'Ej. x = 4' : 'Escribe tu respuesta'}
                autoComplete="off"
              />
            )}
          </label>
          {esCodigo && (
            <p className="ayuda-campo">Escribe solo el método. Al comprobar se compila y se prueba con varios casos.</p>
          )}
          <button className="primario" disabled={!respuesta.trim() || registrar.isPending}>
            {registrar.isPending ? (esCodigo ? 'Compilando y probando…' : 'Revisando…') : 'Comprobar'}
          </button>
        </form>

        {registrar.error && <p className="estado-error">{registrar.error.message}</p>}
        {resultado && (
          <div className={`resultado ${resultado.correcto ? 'resultado-ok' : 'resultado-mal'}`} role="status">
            <strong>{resultado.mensaje}</strong>
            {resultado.observacion && <p>{resultado.observacion}</p>}
            {resultado.casos && (
              <ul className="casos">
                {resultado.casos.map((c) => (
                  <li key={c.entrada} className={c.correcto ? 'caso-ok' : 'caso-mal'}>
                    <code>{c.entrada}</code> {c.correcto ? '✓' : '✗'}{' '}
                    {!c.correcto && c.obtenido !== null && (
                      <span>
                        devolvió <code>{c.obtenido}</code>, se esperaba <code>{c.esperado}</code>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {resultado.tipoError && (
              <p>
                Posible error: <em>{resultado.tipoError.nombre}</em>. Revisa ese paso o pregúntale al tutor.
              </p>
            )}
          </div>
        )}

        {yaResuelto && (
          <div className="siguiente">
            <button className="primario" onClick={irAlSiguiente} disabled={buscandoSiguiente}>
              {buscandoSiguiente ? 'Buscando…' : 'Siguiente ejercicio →'}
            </button>
            {avisoSiguiente && <p className="estado">{avisoSiguiente}</p>}
          </div>
        )}

        {!!intentos?.length && (
          <p className="ayuda-campo">
            Intentos: {intentos.length} · {intentos.filter((i) => i.correcto).length} correcto(s)
          </p>
        )}
      </section>

      <div className="practica-apoyo">
        <PanelAyuda ejercicioId={ejercicioId} borrador={respuesta} />
        <ChatTutor ejercicioId={ejercicioId} />
      </div>
    </div>
  )
}
