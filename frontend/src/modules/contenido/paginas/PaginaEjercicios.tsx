import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Estado } from '../../../shared/ui/Estado'
import { useSiguienteEjercicio } from '../../adaptacion/api'
import { useEjercicios, useMaterias } from '../api'
import { ETIQUETA_DIFICULTAD, type Dificultad } from '../tipos'

const DIFICULTADES: Dificultad[] = ['facil', 'medio', 'dificil']

/** CU5/CU7: ejercicios de una materia, filtrables por dificultad. */
export function PaginaEjercicios() {
  const { materia: slug } = useParams()
  const [dificultad, setDificultad] = useState<Dificultad | undefined>()
  const { data: materias } = useMaterias()
  const { data: ejercicios, isPending, error } = useEjercicios({ materia: slug, dificultad })
  const { data: recomendado } = useSiguienteEjercicio(slug ?? '')

  const materia = materias?.find((m) => m.slug === slug)

  return (
    <section>
      <Link to="/" className="volver">
        ← Materias
      </Link>
      <h1>{materia?.nombre ?? 'Ejercicios'}</h1>

      {/* CU21: el ejercicio que el sistema recomienda según el desempeño. */}
      {recomendado?.ejercicio && (
        <div className="tarjeta recomendado">
          <p>
            <strong>{recomendado.refuerzo ? 'Refuerzo recomendado' : 'Recomendado para ti'}</strong> · nivel{' '}
            {ETIQUETA_DIFICULTAD[recomendado.dificultadSugerida].toLowerCase()}
          </p>
          {recomendado.refuerzo && (
            <p className="ayuda-campo">Para practicar un error que se repitió: {recomendado.refuerzo.nombre}.</p>
          )}
          <p className="enunciado-corto">{recomendado.ejercicio.enunciado.split('\n')[0]}</p>
          <Link to={`/practica/${recomendado.ejercicio.id}`} className="boton primario">
            Empezar
          </Link>
        </div>
      )}

      <div className="filtros" role="group" aria-label="Filtrar por dificultad">
        <button className={!dificultad ? 'activo' : ''} onClick={() => setDificultad(undefined)}>
          Todas
        </button>
        {DIFICULTADES.map((d) => (
          <button key={d} className={dificultad === d ? 'activo' : ''} onClick={() => setDificultad(d)}>
            {ETIQUETA_DIFICULTAD[d]}
          </button>
        ))}
      </div>

      <Estado cargando={isPending} error={error} vacio={ejercicios?.length === 0}>
        <ol className="lista-ejercicios">
          {ejercicios?.map((e) => (
            <li key={e.id} className="tarjeta">
              <div className="etiquetas">
                <span className={`chip chip-${e.dificultad}`}>{ETIQUETA_DIFICULTAD[e.dificultad]}</span>
                <span className="chip">{e.tema.nombre}</span>
                <span className="chip">{e.nivelEducativo}</span>
              </div>
              <pre className="enunciado">{e.enunciado}</pre>
              <Link to={`/practica/${e.id}`} className="boton">
                Resolver
              </Link>
            </li>
          ))}
        </ol>
      </Estado>
    </section>
  )
}
