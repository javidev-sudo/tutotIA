import { ArrowRight } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { tieneToken } from '../../../shared/api/cliente'
import { Aviso, Boton, Campo } from '../../../shared/ui/componentes'
import { useIngresoDocente, useRegistroDocente } from '../api'
import { PantallaIngreso } from '../componentes/PantallaIngreso'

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
    <PantallaIngreso titulo="Espacio docente" subtitulo="Crea aulas y sigue el avance de tus estudiantes.">
      <div className="segmentado" role="tablist" aria-label="Elige una opción" style={{ width: '100%' }}>
        {(['ingreso', 'registro'] as Modo[]).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={modo === m}
            style={{ flex: 1, justifyContent: 'center' }}
            onClick={() => setModo(m)}
          >
            {m === 'ingreso' ? 'Ingresar' : 'Crear cuenta'}
          </button>
        ))}
      </div>

      <form className="formulario" onSubmit={enviar}>
        {modo === 'registro' && (
          <Campo etiqueta="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} minLength={2} maxLength={80} required />
        )}
        <Campo
          etiqueta="Usuario"
          value={usuario}
          onChange={(e) => setUsuario(e.target.value)}
          autoComplete="username"
          pattern="[A-Za-z0-9._\-]{3,60}"
          title="3 a 60 caracteres: letras, números, punto o guion"
          required
        />
        <Campo
          etiqueta="Clave"
          type="password"
          ayuda={modo === 'registro' ? 'Al menos 8 caracteres.' : undefined}
          value={clave}
          onChange={(e) => setClave(e.target.value)}
          autoComplete={modo === 'ingreso' ? 'current-password' : 'new-password'}
          minLength={modo === 'registro' ? 8 : 1}
          required
        />
        {accion.error && <Aviso tipo="error">{accion.error.message}</Aviso>}
        <Boton type="submit" variante="principal" bloque cargando={accion.isPending} iconoFinal={ArrowRight}>
          {modo === 'ingreso' ? 'Ingresar' : 'Crear cuenta'}
        </Boton>
      </form>
      <p className="texto-suave texto-centro">
        ¿Eres estudiante?{' '}
        <Link className="enlace" to="/ingresar">
          Ingresa con el código de tu aula
        </Link>
      </p>
    </PantallaIngreso>
  )
}
