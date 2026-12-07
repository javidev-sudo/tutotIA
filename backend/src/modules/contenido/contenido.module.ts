import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContenidoController } from './contenido.controller.js';
import { ContenidoService } from './contenido.service.js';
import { Ejercicio } from './entities/ejercicio.entity.js';
import { Materia } from './entities/materia.entity.js';
import { Tema } from './entities/tema.entity.js';
import { TipoError } from './entities/tipo-error.entity.js';

/** M2 Contenido: materias, temas, banco de ejercicios y catálogo de errores. */
@Module({
  imports: [TypeOrmModule.forFeature([Materia, Tema, Ejercicio, TipoError])],
  controllers: [ContenidoController],
  providers: [ContenidoService],
  exports: [ContenidoService],
})
export class ContenidoModule {}
