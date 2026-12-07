import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Intento } from '../practica/entities/intento.entity.js';
import { AyudaSolicitada } from '../tutor/entities/ayuda-solicitada.entity.js';
import { DocenteController } from './docente.controller.js';
import { DocenteService } from './docente.service.js';

/**
 * M6 Panel Docente y Analítica — CU23–CU26: desempeño, dificultades, exportación.
 * CU26 (métricas de evaluación del piloto: rúbrica, SUS) se agrega en la fase de Transición (PUDS).
 */
@Module({
  imports: [
    // Solo lectura sobre datos de Práctica y Tutor.
    TypeOrmModule.forFeature([Intento, AyudaSolicitada]),
    AuthModule,
  ],
  controllers: [DocenteController],
  providers: [DocenteService],
})
export class DocenteModule {}
