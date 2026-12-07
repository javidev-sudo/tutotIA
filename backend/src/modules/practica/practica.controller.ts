import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { Roles, UsuarioActual, type UsuarioSesion } from '../../common/decorators/index.js';
import { Rol } from '../../common/enums/index.js';
import { RegistrarIntentoDto } from './dto/registrar-intento.dto.js';
import { PracticaService } from './practica.service.js';

/** M3 Práctica y Evaluación — CU9–CU12. */
@Roles(Rol.ESTUDIANTE)
@Controller('practica')
export class PracticaController {
  constructor(private readonly practica: PracticaService) {}

  /** CU9–CU11 */
  @Post('intentos')
  registrarIntento(@UsuarioActual() usuario: UsuarioSesion, @Body() dto: RegistrarIntentoDto) {
    return this.practica.registrarIntento(usuario.id, dto);
  }

  @Get('ejercicios/:ejercicioId/intentos')
  intentos(
    @UsuarioActual() usuario: UsuarioSesion,
    @Param('ejercicioId', ParseIntPipe) ejercicioId: number,
  ) {
    return this.practica.intentosDeEjercicio(usuario.id, ejercicioId);
  }

  /** CU12 */
  @Get('progreso')
  progreso(@UsuarioActual() usuario: UsuarioSesion) {
    return this.practica.progreso(usuario.id);
  }
}
