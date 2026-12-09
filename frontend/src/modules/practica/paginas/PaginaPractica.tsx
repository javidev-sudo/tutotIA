import { ArrowLeft, CircleCheck, CircleX, Sparkles, Target } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { Aviso, Boton, Campo, Enunciado } from '../../../shared/ui/componentes'
import { Estado } from '../../../shared/ui/Estado'
import { BotonEjercicioNuevo } from '../../adaptacion/componentes/BotonEjercicioNuevo'
import { useEjercicio } from '../../contenido/api'
import { IconoMateria } from '../../contenido/componentes/IconoMateria'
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
    <div className="contenedor" style={{ maxWidth: 1280 }}>
      <Estado cargando={isPending} error={error}>
        {ejercicio && <Practica key={ejercicioId} ejercicioId={ejercicioId} ejercicio={ejercicio} />}
      </Estado>
    </div>
  )
}

function Practica({
  ejercicioId,
  ejercicio,
}: {
  ejercicioId: number
  ejercicio: NonNullable<ReturnType<typeof useEjercicio>['data']>
}) {
  const refuerzo = (useLocation().state as { refuerzo?: { nombre: string } | null } | null)?.refuerzo
  const registrar = useRegistrarIntento()
  const { data: intentos } = useIntentos(ejercicioId)
  const [respuesta, setRespuesta] = useState('')
  const [resultado, setResultado] = useState<ResultadoIntento | null>(null)
  const inicio = useRef(Date.now())

  const materia = ejercicio.tema.materia?.slug ?? ''
  const esCodigo = ejercicio.tipoRespuesta === 'codigo'
  const yaResuelto = resultado?.correcto || intentos?.some((i) => i.correcto)
  const correctos = intentos?.filter((i) => i.correcto).length ?? 0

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

  return (
    <>
      <Link to={`/materias/${materia}`} className="volver">
        <ArrowLeft size={16} aria-hidden="true" /> {ejercicio.tema.materia?.nombre ?? 'Ejercicios'}
      </Link>

      <div className="practica">
        <div className="practica__ejercicio">
          {refuerzo && (
            <Aviso tipo="info" titulo="Ejercicio de refuerzo">
              Practiquemos para evitar el «{refuerzo.nombre}».
            </Aviso>
          )}

          <section className="tarjeta pila" aria-labelledby="titulo-ejercicio" style={{ gap: 'var(--esp-5)' }}>
            <div className="fila" style={{ justifyContent: 'space-between' }}>
              <div className="fila">
                <IconoMateria slug={materia} tamano={20} />
                <div>
                  <h1 id="titulo-ejercicio" style={{ fontSize: 'var(--texto-lg)' }}>
                    {ejercicio.tema.nombre}
                  </h1>
                  <p className="texto-suave">{ejercicio.tema.materia?.nombre}</p>
                </div>
              </div>
              <div className="etiquetas">
                <span className={`chip chip--${ejercicio.dificultad}`}>{ETIQUETA_DIFICULTAD[ejercicio.dificultad]}</span>
                {ejercicio.generadoPorIa && (
                  <span className="chip chip--ia">
                    <Sparkles size={12} aria-hidden="true" /> Creado para ti
                  </span>
                )}
              </div>
            </div>

            <Enunciado texto={ejercicio.enunciado} />

            <form className="formulario" onSubmit={enviar}>
              {esCodigo ? (
                <Campo
                  etiqueta="Tu código"
                  multilinea
                  className="entrada--codigo"
                  ayuda="Escribe solo el método. Al comprobar se compila y se prueba con varios casos."
                  value={respuesta}
                  onChange={(e) => setRespuesta(e.target.value)}
                  placeholder={'static int sumaHasta(int n) {\n    // tu código\n}'}
                />
              ) : (
                <Campo
                  etiqueta="Tu respuesta"
                  value={respuesta}
                  onChange={(e) => setRespuesta(e.target.value)}
                  placeholder={ejercicio.tipoRespuesta === 'numerica' ? 'Ej. x = 4' : 'Escribe tu respuesta'}
                  autoComplete="off"
                  inputMode={ejercicio.tipoRespuesta === 'numerica' ? 'decimal' : undefined}
                />
              )}
              <div className="fila" style={{ justifyContent: 'space-between' }}>
                {!!intentos?.length && (
                  <span className="texto-suave">
                    Intentos: {intentos.length} · {correctos} correcto{correctos === 1 ? '' : 's'}
                  </span>
                )}
                <Boton
                  type="submit"
                  variante="principal"
                  icono={Target}
                  cargando={registrar.isPending}
                  disabled={!respuesta.trim()}
                  style={{ marginLeft: 'auto' }}
                >
                  {registrar.isPending ? (esCodigo ? 'Compilando y probando…' : 'Revisando…') : 'Comprobar'}
                </Boton>
              </div>
            </form>

            {registrar.error && <Aviso tipo="error">{registrar.error.message}</Aviso>}
            {resultado && (
              <Aviso tipo={resultado.correcto ? 'exito' : 'error'} titulo={resultado.mensaje}>
                {resultado.observacion && <p>{resultado.observacion}</p>}
                {resultado.casos && (
                  <ul className="casos">
                    {resultado.casos.map((c) => (
                      <li key={c.entrada}>
                        {c.correcto ? <CircleCheck size={16} aria-label="Correcto" /> : <CircleX size={16} aria-label="Incorrecto" />}
                        <code>{c.entrada}</code>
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
                    Posible error: <strong>{resultado.tipoError.nombre}</strong>. Revisa ese paso o pregúntale al tutor.
                  </p>
                )}
              </Aviso>
            )}

            {yaResuelto && (
              <div className="fila">
                <BotonEjercicioNuevo materia={materia} texto="Siguiente ejercicio" />
              </div>
            )}
          </section>
        </div>

        <aside className="practica__apoyo" aria-label="Ayuda del tutor">
          <PanelAyuda ejercicioId={ejercicioId} borrador={respuesta} />
          <ChatTutor ejercicioId={ejercicioId} />
        </aside>
      </div>
    </>
  )
}
