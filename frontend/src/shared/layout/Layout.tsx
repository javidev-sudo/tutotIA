import { NavLink, Outlet, useNavigate } from 'react-router'
import { useSalir, useYo } from '../../modules/auth/api'
import { tieneToken } from '../api/cliente'

export function Layout() {
  const navegar = useNavigate()
  const { data: usuario } = useYo(tieneToken())
  const salir = useSalir()
  const esDocente = usuario?.rol === 'docente'

  return (
    <div className="app">
      <header className="cabecera">
        <NavLink to={esDocente ? '/docente' : '/'} className="marca">
          Tutor IA
        </NavLink>
        {usuario && (
          <nav>
            {esDocente ? <NavLink to="/docente">Mis aulas</NavLink> : <NavLink to="/">Materias</NavLink>}
            <span className="usuario">{usuario.nombre}</span>
            <button
              className="enlace"
              disabled={salir.isPending}
              onClick={() =>
                salir.mutate(undefined, {
                  onSettled: () => navegar(esDocente ? '/docente/ingresar' : '/ingresar', { replace: true }),
                })
              }
            >
              Salir
            </button>
          </nav>
        )}
      </header>
      <main className="contenido">
        <Outlet />
      </main>
    </div>
  )
}
