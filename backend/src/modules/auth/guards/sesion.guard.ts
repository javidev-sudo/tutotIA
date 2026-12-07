import {
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ES_PUBLICO, type UsuarioSesion } from '../../../common/decorators/index.js';
import { AuthService } from '../auth.service.js';

/**
 * CU4: guard global. Exige `Authorization: Bearer <token>` salvo en endpoints @Publico().
 * Deja el usuario en `request.usuario` para @UsuarioActual() y RolesGuard.
 */
@Injectable()
export class SesionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly auth: AuthService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const esPublico = this.reflector.getAllAndOverride<boolean>(ES_PUBLICO, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (esPublico) return true;

    const request = ctx
      .switchToHttp()
      .getRequest<{ headers: Record<string, string | undefined>; usuario?: UsuarioSesion }>();
    const [tipo, token] = request.headers.authorization?.split(' ') ?? [];
    if (tipo !== 'Bearer' || !token) {
      throw new UnauthorizedException('Debes iniciar sesión');
    }

    const usuario = await this.auth.validarToken(token);
    if (!usuario) throw new UnauthorizedException('Sesión inválida o expirada');
    request.usuario = usuario;
    return true;
  }
}
