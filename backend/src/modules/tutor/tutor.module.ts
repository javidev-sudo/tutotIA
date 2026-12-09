import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContenidoModule } from '../contenido/contenido.module.js';
import { Intento } from '../practica/entities/intento.entity.js';
import { AyudaSolicitada } from './entities/ayuda-solicitada.entity.js';
import { MensajeTutor } from './entities/mensaje-tutor.entity.js';
import { GuardarrailService } from './services/guardarrail.service.js';
import { IaService } from './services/ia.service.js';
import { TutorController } from './tutor.controller.js';
import { TutorService } from './tutor.service.js';

/** M4 Tutor IA — CU13–CU17: escalera de ayuda, guardarraíl, chat socrático con Gemini (Vertex AI). */
@Module({
  imports: [
    // Intento: solo lectura (lo escribe el módulo Práctica).
    TypeOrmModule.forFeature([AyudaSolicitada, MensajeTutor, Intento]),
    ContenidoModule,
  ],
  controllers: [TutorController],
  providers: [TutorService, IaService, GuardarrailService],
  exports: [TutorService, IaService, GuardarrailService],
})
export class TutorModule {}
