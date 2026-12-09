import { Controller, Get, Header, Param, ParseIntPipe, StreamableFile } from '@nestjs/common';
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

  /** CU25: reporte formal en Excel (resumen, estudiantes, temas, errores, detalle y notas). */
  @Get('reporte-excel')
  async reporteExcel(@UsuarioActual() u: UsuarioSesion, @Param('aulaId', ParseIntPipe) aulaId: number) {
    const { archivo, nombre } = await this.docente.reporteExcel(u.id, aulaId);
    return new StreamableFile(archivo, {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      disposition: `attachment; filename="${nombre}"`,
      length: archivo.length,
    });
  }

  /** CU25 (formato simple): CSV con el resumen por estudiante. */
  @Get('exportar')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="resumen-aula.csv"')
  exportar(@UsuarioActual() u: UsuarioSesion, @Param('aulaId', ParseIntPipe) aulaId: number) {
    return this.docente.exportarCsv(u.id, aulaId);
  }
}
