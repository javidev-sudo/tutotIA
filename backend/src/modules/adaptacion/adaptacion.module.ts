import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { ContenidoModule } from '../contenido/contenido.module.js';
import { CodigoJavaModule } from '../practica/codigo-java.module.js';
import { Intento } from '../practica/entities/intento.entity.js';
import { TutorModule } from '../tutor/tutor.module.js';
import { AdaptacionController } from './adaptacion.controller.js';
import { AdaptacionService } from './adaptacion.service.js';
import { PerfilTema } from './entities/perfil-tema.entity.js';
import { GeneradorEjerciciosService } from './services/generador-ejercicios.service.js';

/** M5 Adaptación y Perfil — CU18–CU22: perfil por tema, ajuste de dificultad, refuerzo. */
@Module({
  imports: [
    // Intento: solo lectura (lo escribe el módulo Práctica).
    TypeOrmModule.forFeature([PerfilTema, Intento]),
    AuthModule,
    ContenidoModule,
    TutorModule,
    CodigoJavaModule,
  ],
  controllers: [AdaptacionController],
  providers: [AdaptacionService, GeneradorEjerciciosService],
  exports: [AdaptacionService],
})
export class AdaptacionModule {}
