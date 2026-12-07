import { Controller, Get, Header, Param, ParseIntPipe } from '@nestjs/common';
import { Roles, UsuarioActual, type UsuarioSesion } from '../../common/decorators/index.js';
import { Rol } from '../../common/enums/index.js';
import { DocenteService } from './docente.service.js';

/** M6 Panel Docente y Analítica — CU23–CU26. */
@Roles(Rol.DOCENTE)
@Controller('docente/aulas/:aulaId')
export class DocenteController {
  constructor(private readonly docente: DocenteService) {}

  /** CU23 */
  @Get('resumen')
  resumen(@UsuarioActual() u: UsuarioSesion, @Param('aulaId', ParseIntPipe) aulaId: number) {
    return this.docente.resumenAula(u.id, aulaId);
  }

  /** CU24 */
  @Get('dificultades')
  dificultades(@UsuarioActual() u: UsuarioSesion, @Param('aulaId', ParseIntPipe) aulaId: number) {
    return this.docente.dificultadesAula(u.id, aulaId);
  }

  /** CU25 */
  @Get('exportar')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="resumen-aula.csv"')
  exportar(@UsuarioActual() u: UsuarioSesion, @Param('aulaId', ParseIntPipe) aulaId: number) {
    return this.docente.exportarCsv(u.id, aulaId);
  }
}
