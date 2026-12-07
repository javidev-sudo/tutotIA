// M1 Acceso y Usuarios: espejo de /api/auth
import type { NivelEducativo, Rol } from '../../shared/tipos'

export interface UsuarioSesion {
  id: number
  nombre: string
  rol: Rol
  aulaId: number | null
  nivelEducativo: NivelEducativo | null
}

export interface RespuestaSesion {
  token: string
  usuario: UsuarioSesion
}

export interface Aula {
  id: number
  nombre: string
  codigo: string
  creadoEn: string
}
