import { BookOpen, LayoutGrid, LogOut } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router'
import { useSalir, useYo } from '../../modules/auth/api'
import { tieneToken } from '../api/cliente'
import { BotonTema, SelectorTema } from '../tema/SelectorTema'
import { Avatar } from '../ui/componentes'
import { Logo } from '../ui/Logo'

/**
 * Estructura de la app con sesión: barra lateral en escritorio y cabecera compacta en celulares.
 * Sin sesión (pantallas de ingreso) solo se muestra el contenido.
 */
export function Layout() {
  const navegar = useNavigate()
  const { data: usuario } = useYo(tieneToken())
  const salir = useSalir()

  if (!usuario) return <Outlet />

  const esDocente = usuario.rol === 'docente'
  const inicio = esDocente ? '/docente' : '/'
  const enlaces = esDocente
    ? [{ a: '/docente', texto: 'Mis aulas', Icono: LayoutGrid, exacto: false }]
    : [{ a: '/', texto: 'Materias', Icono: BookOpen, exacto: true }]

  function cerrarSesion() {
    salir.mutate(undefined, {
      onSettled: () => navegar(esDocente ? '/docente/ingresar' : '/ingresar', { replace: true }),
    })
  }

  return (
    <div className="app">
      <aside className="barra-lateral" aria-label="Navegación principal">
        <NavLink to={inicio} aria-label="TUTOR-IA, ir al inicio">
          <Logo />
        </NavLink>
        <nav>
          <ul className="nav-lista">
            {enlaces.map(({ a, texto, Icono, exacto }) => (
              <li key={a}>
                <NavLink to={a} end={exacto} className="nav-enlace">
                  <Icono size={20} aria-hidden="true" />
                  {texto}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="barra-lateral__pie">
          <SelectorTema soloIconos />
          <div className="tarjeta-usuario">
            <Avatar nombre={usuario.nombre} />
            <div className="tarjeta-usuario__datos">
              {/* Si el nombre es largo se recorta con "…"; el nombre completo aparece al pasar el cursor. */}
              <div className="tarjeta-usuario__nombre" title={usuario.nombre}>
                {usuario.nombre}
              </div>
              <div className="tarjeta-usuario__rol">
                {esDocente ? 'Docente' : `Estudiante${usuario.nivelEducativo ? ` · ${usuario.nivelEducativo}` : ''}`}
              </div>
            </div>
            <button
              type="button"
              className="boton-icono"
              onClick={cerrarSesion}
              disabled={salir.isPending}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      <header className="cabecera-movil">
        <NavLink to={inicio} aria-label="TUTOR-IA, ir al inicio">
          <Logo pequeno conLema={false} />
        </NavLink>
        <div className="cabecera-movil__acciones">
          {enlaces.map(({ a, texto, Icono }) => (
            <NavLink key={a} to={a} className="boton-icono" aria-label={texto} title={texto}>
              <Icono size={20} />
            </NavLink>
          ))}
          <BotonTema />
          <button
            type="button"
            className="boton-icono"
            onClick={cerrarSesion}
            disabled={salir.isPending}
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <main className="principal" id="contenido">
        <Outlet />
      </main>
    </div>
  )
}
