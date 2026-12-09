import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { BarraProgreso } from '../../../shared/ui/componentes'
import { Estado } from '../../../shared/ui/Estado'
import { useYo } from '../../auth/api'
import { useProgreso } from '../../practica/api'
import { useEjercicios, useMaterias } from '../api'
import { IconoMateria } from '../componentes/IconoMateria'

/** CU5 + CU12: materias con sus temas y el progreso del estudiante en cada una. */
export function PaginaMaterias() {
  const { data: usuario } = useYo()
  const { data: materias, isPending, error } = useMaterias()
  const { data: ejercicios } = useEjercicios({})
  const { data: progreso } = useProgreso()

  const totalPorMateria = (slug: string) =>
    ejercicios?.filter((e) => e.tema.materia?.slug === slug).length ?? 0

  return (
    <div className="contenedor">
      <header className="encabezado">
        <div className="encabezado__textos">
          <h1>{usuario ? `¡Hola, ${usuario.nombre}!` : '¿Qué quieres practicar hoy?'}</h1>
          <p className="encabezado__sub">
            Elige una materia. El tutor te guía con pistas y preguntas, sin darte la respuesta de inmediato.
          </p>
        </div>
      </header>

      <Estado cargando={isPending} error={error} vacio={materias?.length === 0}>
        <div className="rejilla">
          {materias?.map((materia) => {
            const p = progreso?.find((x) => x.materia === materia.slug)
            return (
              <Link
                key={materia.id}
                to={`/materias/${materia.slug}`}
                className="tarjeta tarjeta--interactiva tarjeta-materia"
              >
                <div className="tarjeta-materia__cabecera">
                  <IconoMateria slug={materia.slug} />
                  <h2>{materia.nombre}</h2>
                  <ChevronRight className="tarjeta-materia__ir" size={20} aria-hidden="true" />
                </div>
                <div className="etiquetas">
                  {materia.temas?.map((tema) => (
                    <span key={tema.id} className="chip">
                      {tema.nombre}
                    </span>
                  ))}
                </div>
                <BarraProgreso
                  etiqueta="Ejercicios resueltos"
                  valor={p?.ejerciciosResueltos ?? 0}
                  total={Math.max(totalPorMateria(materia.slug), p?.ejerciciosResueltos ?? 0)}
                />
                <p className="texto-suave">
                  {p ? `${p.correctos} de ${p.intentos} intentos correctos` : 'Aún no practicaste esta materia'}
                </p>
              </Link>
            )
          })}
        </div>
      </Estado>
    </div>
  )
}
