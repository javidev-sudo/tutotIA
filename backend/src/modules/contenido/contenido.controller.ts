import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { Publico } from '../../common/decorators/index.js';
import { ContenidoService } from './contenido.service.js';
import { FiltroEjerciciosDto } from './dto/filtro-ejercicios.dto.js';

/** M2 Contenido — CU5–CU8. El catálogo es público (no expone soluciones). */
@Publico()
@Controller('contenido')
export class ContenidoController {
  constructor(private readonly contenido: ContenidoService) {}

  @Get('materias')
  listarMaterias() {
    return this.contenido.listarMaterias();
  }

  @Get('ejercicios')
  listarEjercicios(@Query() filtro: FiltroEjerciciosDto) {
    return this.contenido.listarEjercicios(filtro);
  }

  @Get('ejercicios/:id')
  obtenerEjercicio(@Param('id', ParseIntPipe) id: number) {
    return this.contenido.obtenerEjercicio(id);
  }
}
