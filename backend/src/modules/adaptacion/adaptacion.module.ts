import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContenidoModule } from '../contenido/contenido.module.js';
import { Intento } from '../practica/entities/intento.entity.js';
import { AdaptacionController } from './adaptacion.controller.js';
import { AdaptacionService } from './adaptacion.service.js';
import { PerfilTema } from './entities/perfil-tema.entity.js';

/** M5 Adaptación y Perfil — CU18–CU22: perfil por tema, ajuste de dificultad, refuerzo. */
@Module({
  imports: [
    // Intento: solo lectura (lo escribe el módulo Práctica).
    TypeOrmModule.forFeature([PerfilTema, Intento]),
    ContenidoModule,
  ],
  controllers: [AdaptacionController],
  providers: [AdaptacionService],
  exports: [AdaptacionService],
})
export class AdaptacionModule {}
