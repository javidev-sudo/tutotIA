import { Link } from 'react-router'
import { Estado } from '../../../shared/ui/Estado'
import { useProgreso } from '../../practica/api'
import { useMaterias } from '../api'

/** CU5 + CU12: materias con sus temas y el progreso del estudiante en cada una. */
export function PaginaMaterias() {
  const { data: materias, isPending, error } = useMaterias()
  const { data: progreso } = useProgreso()

  return (
    <section>
      <h1>¿Qué quieres practicar hoy?</h1>
      <p className="subtitulo">
        Elige una materia. El tutor te guiará con pistas y preguntas, sin darte la respuesta de inmediato.
      </p>
      <Estado cargando={isPending} error={error} vacio={materias?.length === 0}>
        <div className="rejilla">
          {materias?.map((materia) => {
            const p = progreso?.find((x) => x.materia === materia.slug)
            return (
              <Link key={materia.id} to={`/materias/${materia.slug}`} className="tarjeta">
                <h2>{materia.nombre}</h2>
                <ul>
                  {materia.temas?.map((tema) => (
                    <li key={tema.id}>{tema.nombre}</li>
                  ))}
                </ul>
                <p className="progreso">
                  {p
                    ? `${p.ejerciciosResueltos} resuelto(s) · ${p.correctos}/${p.intentos} intentos correctos`
                    : 'Aún no practicaste esta materia'}
                </p>
              </Link>
            )
          })}
        </div>
      </Estado>
    </section>
  )
}
