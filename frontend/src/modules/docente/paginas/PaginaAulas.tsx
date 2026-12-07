import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Estado } from '../../../shared/ui/Estado'
import { useAulas, useCrearAula } from '../../auth/api'

/** CU2: el docente crea aulas y comparte su código con los estudiantes. */
export function PaginaAulas() {
  const { data: aulas, isPending, error } = useAulas()
  const crear = useCrearAula()
  const [nombre, setNombre] = useState('')

  function enviar(e: FormEvent) {
    e.preventDefault()
    crear.mutate(nombre.trim(), { onSuccess: () => setNombre('') })
  }

  return (
    <section>
      <h1>Mis aulas</h1>
      <p className="subtitulo">Comparte el código del aula con tus estudiantes para que ingresen.</p>

      <form className="tarjeta formulario fila" onSubmit={enviar}>
        <label>
          Nueva aula
          <input
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej. 3ro de secundaria A"
            minLength={2}
            maxLength={100}
            required
          />
        </label>
        <button className="primario" disabled={crear.isPending}>
          {crear.isPending ? 'Creando…' : 'Crear aula'}
        </button>
      </form>
      {crear.error && <p className="estado-error">{crear.error.message}</p>}

      <Estado cargando={isPending} error={error} vacio={aulas?.length === 0}>
        <div className="rejilla aulas">
          {aulas?.map((aula) => (
            <Link key={aula.id} to={`/docente/aulas/${aula.id}`} className="tarjeta">
              <h2>{aula.nombre}</h2>
              <p className="codigo-aula" aria-label={`Código del aula: ${aula.codigo}`}>
                {aula.codigo}
              </p>
              <p className="ayuda-campo">Ver desempeño →</p>
            </Link>
          ))}
        </div>
      </Estado>
    </section>
  )
}
