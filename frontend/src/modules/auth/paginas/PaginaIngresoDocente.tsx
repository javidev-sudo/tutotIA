import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { tieneToken } from '../../../shared/api/cliente'
import { useIngresoDocente, useRegistroDocente } from '../api'

type Modo = 'ingreso' | 'registro'

/** CU2: el docente ingresa o crea su cuenta con usuario y clave. */
export function PaginaIngresoDocente() {
  const navegar = useNavigate()
  const ingreso = useIngresoDocente()
  const registro = useRegistroDocente()
  const [modo, setModo] = useState<Modo>('ingreso')
  const [nombre, setNombre] = useState('')
  const [usuario, setUsuario] = useState('')
  const [clave, setClave] = useState('')

  const accion = modo === 'ingreso' ? ingreso : registro
  if (tieneToken() && !accion.isSuccess) return <Navigate to="/docente" replace />

  function enviar(e: FormEvent) {
    e.preventDefault()
    const alTerminar = { onSuccess: () => navegar('/docente', { replace: true }) }
    if (modo === 'ingreso') ingreso.mutate({ usuario: usuario.trim(), clave }, alTerminar)
    else registro.mutate({ nombre: nombre.trim(), usuario: usuario.trim(), clave }, alTerminar)
  }

  return (
    <section className="ingreso">
      <h1>Docentes</h1>
      <p className="subtitulo">Crea aulas y sigue el avance de tus estudiantes.</p>

      <div className="filtros pestanas" role="tablist">
        <button role="tab" aria-selected={modo === 'ingreso'} className={modo === 'ingreso' ? 'activo' : ''} onClick={() => setModo('ingreso')}>
          Ingresar
        </button>
        <button role="tab" aria-selected={modo === 'registro'} className={modo === 'registro' ? 'activo' : ''} onClick={() => setModo('registro')}>
          Crear cuenta
        </button>
      </div>

      <form className="tarjeta formulario" onSubmit={enviar}>
        {modo === 'registro' && (
          <label>
            Nombre
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} minLength={2} maxLength={80} required />
          </label>
        )}
        <label>
          Usuario
          <input
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            autoComplete="username"
            pattern="[A-Za-z0-9._\-]{3,60}"
            title="3 a 60 caracteres: letras, números, punto o guion"
            required
          />
        </label>
        <label>
          Clave
          <input
            type="password"
            value={clave}
            onChange={(e) => setClave(e.target.value)}
            autoComplete={modo === 'ingreso' ? 'current-password' : 'new-password'}
            minLength={modo === 'registro' ? 8 : 1}
            required
          />
        </label>
        {modo === 'registro' && <p className="ayuda-campo">La clave debe tener al menos 8 caracteres.</p>}
        {accion.error && <p className="estado-error">{accion.error.message}</p>}
        <button className="primario" disabled={accion.isPending}>
          {accion.isPending ? 'Un momento…' : modo === 'ingreso' ? 'Ingresar' : 'Crear cuenta'}
        </button>
      </form>
      <p className="ayuda-campo">
        ¿Eres estudiante? <Link to="/ingresar">Ingresa con el código de tu aula</Link>
      </p>
    </section>
  )
}
