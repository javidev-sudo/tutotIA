import { ArrowRight } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { tieneToken } from '../../../shared/api/cliente'
import { Aviso, Boton, Campo } from '../../../shared/ui/componentes'
import { useIngresoEstudiante } from '../api'
import { PantallaIngreso } from '../componentes/PantallaIngreso'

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
    <PantallaIngreso titulo="¡Hola! Entra a tu aula" subtitulo="Pídele el código a tu docente.">
      <form className="formulario" onSubmit={enviar}>
        <Campo
          etiqueta="Código del aula"
          className="entrada--codigo-aula"
          value={codigoAula}
          onChange={(e) => setCodigoAula(e.target.value)}
          placeholder="K7P3QX"
          autoCapitalize="characters"
          autoComplete="off"
          maxLength={12}
          required
        />
        <Campo
          etiqueta="Tu alias"
          ayuda="Usa un apodo, no tu nombre completo. Con el mismo alias continúas tu progreso."
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          autoComplete="off"
          minLength={2}
          maxLength={40}
          required
        />
        {ingreso.error && <Aviso tipo="error">{ingreso.error.message}</Aviso>}
        <Boton type="submit" variante="principal" bloque cargando={ingreso.isPending} iconoFinal={ArrowRight}>
          Ingresar
        </Boton>
      </form>
      <p className="texto-suave texto-centro">
        ¿Eres docente?{' '}
        <Link className="enlace" to="/docente/ingresar">
          Ingresa aquí
        </Link>
      </p>
    </PantallaIngreso>
  )
}
