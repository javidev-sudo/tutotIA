import { Body, Controller, Get, HttpCode, Patch, Post } from '@nestjs/common';
import {
  Publico,
  Roles,
  UsuarioActual,
  type UsuarioSesion,
} from '../../common/decorators/index.js';
import { Rol } from '../../common/enums/index.js';
import { AuthService } from './auth.service.js';
import {
  ActualizarNivelDto,
  CrearAulaDto,
  IngresoDocenteDto,
  IngresoEstudianteDto,
  RegistroDocenteDto,
} from './dto/auth.dto.js';

/** M1 Acceso y Usuarios — CU1–CU4. */
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /** CU1 */
  @Publico()
  @Post('estudiantes/ingreso')
  @HttpCode(200)
  ingresarEstudiante(@Body() dto: IngresoEstudianteDto) {
    return this.auth.ingresarEstudiante(dto);
  }

  @Publico()
  @Post('docentes/registro')
  registrarDocente(@Body() dto: RegistroDocenteDto) {
    return this.auth.registrarDocente(dto);
  }

  @Publico()
  @Post('docentes/ingreso')
  @HttpCode(200)
  ingresarDocente(@Body() dto: IngresoDocenteDto) {
    return this.auth.ingresarDocente(dto);
  }

  @Get('yo')
  perfil(@UsuarioActual() usuario: UsuarioSesion) {
    return this.auth.perfil(usuario.id);
  }

  /** CU3 */
  @Roles(Rol.ESTUDIANTE)
  @Patch('yo/nivel')
  actualizarNivel(@UsuarioActual() usuario: UsuarioSesion, @Body() dto: ActualizarNivelDto) {
    return this.auth.actualizarNivel(usuario.id, dto.nivelEducativo);
  }

  @Post('salir')
  @HttpCode(204)
  salir(@UsuarioActual() usuario: UsuarioSesion) {
    return this.auth.cerrarSesion(usuario.id);
  }

  /** CU2 */
  @Roles(Rol.DOCENTE)
  @Post('aulas')
  crearAula(@UsuarioActual() usuario: UsuarioSesion, @Body() dto: CrearAulaDto) {
    return this.auth.crearAula(usuario.id, dto);
  }

  /** CU2 */
  @Roles(Rol.DOCENTE)
  @Get('aulas')
  listarAulas(@UsuarioActual() usuario: UsuarioSesion) {
    return this.auth.listarAulas(usuario.id);
  }
}
