import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { tieneToken } from '../../../shared/api/cliente'
import { useIngresoEstudiante } from '../api'

/** CU1: el estudiante ingresa con el código del aula y un alias (sin datos personales). */
export function PaginaIngreso() {
  const navegar = useNavigate()
  const ingreso = useIngresoEstudiante()
  const [codigoAula, setCodigoAula] = useState('')
  const [nombre, setNombre] = useState('')

  if (tieneToken() && !ingreso.isSuccess) return <Navigate to="/" replace />

  function enviar(e: FormEvent) {
    e.preventDefault()
    ingreso.mutate(
      { codigoAula: codigoAula.trim().toUpperCase(), nombre: nombre.trim() },
      { onSuccess: () => navegar('/', { replace: true }) },
    )
  }

  return (
    <section className="ingreso">
      <h1>Tutor IA</h1>
      <p className="subtitulo">
        Practica con un tutor que te guía paso a paso, sin darte la respuesta de inmediato.
      </p>
      <form className="tarjeta formulario" onSubmit={enviar}>
        <label>
          Código del aula
          <input
            value={codigoAula}
            onChange={(e) => setCodigoAula(e.target.value)}
            placeholder="Ej. K7P3QX"
            autoCapitalize="characters"
            autoComplete="off"
            maxLength={12}
            required
          />
        </label>
        <label>
          Tu alias
          <input
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Un apodo, no tu nombre completo"
            autoComplete="off"
            minLength={2}
            maxLength={40}
            required
          />
        </label>
        <p className="ayuda-campo">Si vuelves a entrar con el mismo alias, continúas tu progreso.</p>
        {ingreso.error && <p className="estado-error">{ingreso.error.message}</p>}
        <button className="primario" disabled={ingreso.isPending}>
          {ingreso.isPending ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>
      <p className="ayuda-campo">
        ¿Eres docente? <Link to="/docente/ingresar">Ingresa aquí</Link>
      </p>
    </section>
  )
}
