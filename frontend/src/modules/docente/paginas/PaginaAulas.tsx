import { ChevronRight, Plus, Users } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Aviso, Boton, Campo, EstadoVacio } from '../../../shared/ui/componentes'
import { Estado } from '../../../shared/ui/Estado'
import { useAulas, useCrearAula } from '../../auth/api'
import { CodigoAula } from '../componentes/CodigoAula'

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
    <div className="contenedor">
      <header className="encabezado__textos">
        <h1>Mis aulas</h1>
        <p className="encabezado__sub">Comparte el código del aula con tus estudiantes para que ingresen.</p>
      </header>

      <form className="tarjeta formulario-fila" onSubmit={enviar}>
        <Campo
          etiqueta="Nueva aula"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Ej. 3ro de secundaria A"
          minLength={2}
          maxLength={100}
          required
        />
        <Boton type="submit" variante="principal" icono={Plus} cargando={crear.isPending}>
          Crear aula
        </Boton>
      </form>
      {crear.error && <Aviso tipo="error">{crear.error.message}</Aviso>}

      <Estado cargando={isPending} error={error}>
        {aulas?.length === 0 ? (
          <div className="tarjeta">
            <EstadoVacio icono={Users} titulo="Todavía no tienes aulas">
              <p className="texto-suave">Crea la primera y comparte su código con tus estudiantes.</p>
            </EstadoVacio>
          </div>
        ) : (
          <div className="rejilla">
            {aulas?.map((aula) => (
              <article key={aula.id} className="tarjeta tarjeta--interactiva pila" style={{ gap: 'var(--esp-3)' }}>
                <div className="fila" style={{ justifyContent: 'space-between' }}>
                  <h2>
                    {/* El enlace cubre toda la tarjeta; el botón de copiar queda por encima. */}
                    <Link to={`/docente/aulas/${aula.id}`} className="enlace-estirado">
                      {aula.nombre}
                    </Link>
                  </h2>
                  <ChevronRight size={20} aria-hidden="true" style={{ color: 'var(--color-texto-suave)' }} />
                </div>
                <CodigoAula codigo={aula.codigo} />
                <p className="texto-suave">Ver el desempeño del aula</p>
              </article>
            ))}
          </div>
        )}
      </Estado>
    </div>
  )
}
