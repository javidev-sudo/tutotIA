import { Body, Controller, Get, HttpCode, Post, Query } from '@nestjs/common';
import { Roles, UsuarioActual, type UsuarioSesion } from '../../common/decorators/index.js';
import { Rol } from '../../common/enums/index.js';
import { AdaptacionService } from './adaptacion.service.js';
import { SiguienteEjercicioDto } from './dto/siguiente-ejercicio.dto.js';

/** M5 Adaptación y Perfil — CU18–CU22. */
@Roles(Rol.ESTUDIANTE)
@Controller('adaptacion')
export class AdaptacionController {
  constructor(private readonly adaptacion: AdaptacionService) {}

  /** CU21 */
  @Get('siguiente')
  siguiente(@UsuarioActual() usuario: UsuarioSesion, @Query() dto: SiguienteEjercicioDto) {
    return this.adaptacion.siguienteEjercicio(usuario.id, dto.materia);
  }

  /** CU22: ejercicio nuevo creado por la IA; si no se logra, uno del banco. */
  @Post('personalizado')
  @HttpCode(200)
  personalizado(@UsuarioActual() usuario: UsuarioSesion, @Body() dto: SiguienteEjercicioDto) {
    return this.adaptacion.ejercicioPersonalizado(usuario.id, dto.materia);
  }

  /** CU18 */
  @Get('perfil')
  perfil(@UsuarioActual() usuario: UsuarioSesion) {
    return this.adaptacion.perfil(usuario.id);
  }
}
