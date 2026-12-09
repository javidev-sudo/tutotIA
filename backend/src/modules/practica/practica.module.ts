import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdaptacionModule } from '../adaptacion/adaptacion.module.js';
import { ContenidoModule } from '../contenido/contenido.module.js';
import { TutorModule } from '../tutor/tutor.module.js';
import { Intento } from './entities/intento.entity.js';
import { PracticaController } from './practica.controller.js';
import { PracticaService } from './practica.service.js';
import { CodigoJavaModule } from './codigo-java.module.js';
import { VerificadorService } from './services/verificador.service.js';

/** M3 Práctica y Evaluación — CU9–CU12: intentos, verificación determinista, progreso. */
@Module({
  imports: [
    TypeOrmModule.forFeature([Intento]),
    ContenidoModule,
    TutorModule,
    AdaptacionModule,
    CodigoJavaModule,
  ],
  controllers: [PracticaController],
  providers: [PracticaService, VerificadorService],
  exports: [PracticaService],
})
export class PracticaModule {}
