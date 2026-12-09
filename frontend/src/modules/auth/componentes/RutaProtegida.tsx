import { Navigate, Outlet } from 'react-router'
import { ErrorApi, tieneToken } from '../../../shared/api/cliente'
import { Aviso, Esqueleto } from '../../../shared/ui/componentes'
import type { Rol } from '../../../shared/tipos'
import { useYo } from '../api'
import { ElegirNivel } from './ElegirNivel'

/** Página de inicio de cada rol. */
export const INICIO_POR_ROL: Record<Rol, string> = { estudiante: '/', docente: '/docente' }
const INGRESO_POR_ROL: Record<Rol, string> = { estudiante: '/ingresar', docente: '/docente/ingresar' }

/**
 * CU4 (frontend): exige sesión con el rol indicado. Si el usuario es de otro rol,
 * lo lleva a su propio inicio. Los estudiantes deben elegir nivel (CU3) antes de seguir.
 */
export function RutaProtegida({ rol }: { rol: Rol }) {
  const sesionGuardada = tieneToken()
  const { data: usuario, isPending, error } = useYo(sesionGuardada)

  if (!sesionGuardada) return <Navigate to={INGRESO_POR_ROL[rol]} replace />
  if (error instanceof ErrorApi && error.status === 401) return <Navigate to={INGRESO_POR_ROL[rol]} replace />
  if (isPending) {
    return (
      <div className="principal" aria-busy="true" aria-label="Cargando">
        <div className="contenedor">
          <Esqueleto alto={32} ancho={280} />
          <Esqueleto alto={140} />
        </div>
      </div>
    )
  }
  if (error || !usuario) return <Aviso tipo="error" titulo="No se pudo cargar tu sesión">{error?.message}</Aviso>
  if (usuario.rol !== rol) return <Navigate to={INICIO_POR_ROL[usuario.rol]} replace />
  if (usuario.rol === 'estudiante' && !usuario.nivelEducativo) return <ElegirNivel nombre={usuario.nombre} />

  return <Outlet />
}
