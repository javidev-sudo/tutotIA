import { ArrowLeft, ArrowRight, Sparkles, Target } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { claseBoton, partirEnunciado, primeraLineaCodigo } from '../../../shared/ui/componentes'
import { Estado } from '../../../shared/ui/Estado'
import { useSiguienteEjercicio } from '../../adaptacion/api'
import { BotonEjercicioNuevo } from '../../adaptacion/componentes/BotonEjercicioNuevo'
import { useEjercicios, useMaterias } from '../api'
import { IconoMateria } from '../componentes/IconoMateria'
import { ETIQUETA_DIFICULTAD, type Dificultad } from '../tipos'

const DIFICULTADES: Dificultad[] = ['facil', 'medio', 'dificil']

/** CU5/CU7: ejercicios de una materia, filtrables por dificultad; CU21–CU22: recomendados y creados por la IA. */
export function PaginaEjercicios() {
  const { materia: slug } = useParams()
  const [dificultad, setDificultad] = useState<Dificultad | undefined>()
  const { data: materias } = useMaterias()
  const { data: ejercicios, isPending, error } = useEjercicios({ materia: slug, dificultad })
  const { data: recomendado } = useSiguienteEjercicio(slug ?? '')

  const materia = materias?.find((m) => m.slug === slug)

  return (
    <div className="contenedor">
      <Link to="/" className="volver">
        <ArrowLeft size={16} aria-hidden="true" /> Materias
      </Link>

      <header className="fila">
        {slug && <IconoMateria slug={slug} />}
        <div className="encabezado__textos">
          <h1>{materia?.nombre ?? 'Ejercicios'}</h1>
          <p className="encabezado__sub">{ejercicios ? `${ejercicios.length} ejercicios en el banco` : ' '}</p>
        </div>
      </header>

      {/* CU22: ejercicio único, creado por la IA para este estudiante. */}
      {slug && (
        <section className="tarjeta tarjeta--destacada tarjeta-ia" aria-labelledby="titulo-ia">
          <span className="tarjeta-ia__icono" aria-hidden="true">
            <Sparkles size={24} />
          </span>
          <div className="encabezado__textos">
            <h2 id="titulo-ia">Un ejercicio solo para ti</h2>
            <p>La IA crea una pregunta nueva según tu nivel y lo que más te cuesta.</p>
          </div>
          <BotonEjercicioNuevo materia={slug} texto="Crear ejercicio" />
        </section>
      )}

      {/* CU21: el ejercicio del banco que el sistema recomienda según el desempeño. */}
      {recomendado?.ejercicio && (
        <section className="tarjeta tarjeta--compacta" aria-labelledby="titulo-recomendado">
          <div className="ejercicio-item">
            <div className="ejercicio-item__textos">
              <div className="fila" style={{ gap: 8 }}>
                <Target size={18} aria-hidden="true" style={{ color: 'var(--color-identidad)' }} />
                <h2 id="titulo-recomendado" style={{ fontSize: 'var(--texto-md)' }}>
                  {recomendado.refuerzo ? 'Refuerzo recomendado' : 'Recomendado para ti'}
                </h2>
                <span className={`chip chip--${recomendado.dificultadSugerida}`}>
                  {ETIQUETA_DIFICULTAD[recomendado.dificultadSugerida]}
                </span>
              </div>
              {recomendado.refuerzo && (
                <p className="texto-suave">Para practicar un error que se repitió: {recomendado.refuerzo.nombre}.</p>
              )}
              <p className="ejercicio-item__enunciado">{partirEnunciado(recomendado.ejercicio.enunciado).texto}</p>
            </div>
            <Link to={`/practica/${recomendado.ejercicio.id}`} className={claseBoton('secundario')}>
              Empezar <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      <section className="pila" aria-labelledby="titulo-banco">
        <div className="encabezado">
          <h2 id="titulo-banco">Banco de ejercicios</h2>
          <div className="segmentado" role="group" aria-label="Filtrar por dificultad">
            <button type="button" aria-pressed={!dificultad} onClick={() => setDificultad(undefined)}>
              Todas
            </button>
            {DIFICULTADES.map((d) => (
              <button key={d} type="button" aria-pressed={dificultad === d} onClick={() => setDificultad(d)}>
                {ETIQUETA_DIFICULTAD[d]}
              </button>
            ))}
          </div>
        </div>

        <Estado
          cargando={isPending}
          error={error}
          vacio={ejercicios?.length === 0}
          textoVacio="No hay ejercicios con este filtro."
        >
          <ol className="lista-ejercicios">
            {ejercicios?.map((e) => (
              <li key={e.id} className="tarjeta tarjeta--compacta">
                <div className="ejercicio-item">
                  <div className="ejercicio-item__textos">
                    <div className="etiquetas">
                      <span className={`chip chip--${e.dificultad}`}>{ETIQUETA_DIFICULTAD[e.dificultad]}</span>
                      <span className="chip">{e.tema.nombre}</span>
                      <span className="chip">{e.nivelEducativo === 'universidad' ? 'Universidad' : 'Secundaria'}</span>
                    </div>
                    <p className="ejercicio-item__enunciado">{partirEnunciado(e.enunciado).texto}</p>
                    {primeraLineaCodigo(e.enunciado) && (
                      <code className="ejercicio-item__codigo">{primeraLineaCodigo(e.enunciado)}</code>
                    )}
                  </div>
                  <Link to={`/practica/${e.id}`} className={claseBoton('normal')}>
                    Resolver
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        </Estado>
      </section>
    </div>
  )
}
