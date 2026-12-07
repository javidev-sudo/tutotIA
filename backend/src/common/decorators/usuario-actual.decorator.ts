import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import { Rol } from '../enums/rol.enum.js';

/** Datos mínimos del usuario autenticado que el SesionGuard deja en la request. */
export interface UsuarioSesion {
  id: number;
  nombre: string;
  rol: Rol;
  aulaId: number | null;
}

/** Inyecta el usuario autenticado: `@UsuarioActual() usuario: UsuarioSesion`. */
export const UsuarioActual = createParamDecorator(
  (_dato: unknown, ctx: ExecutionContext): UsuarioSesion =>
    ctx.switchToHttp().getRequest<{ usuario: UsuarioSesion }>().usuario,
);
