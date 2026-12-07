import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { validarConfiguracion } from './config/configuracion.js';
import { DatabaseModule } from './database/database.module.js';
import { AdaptacionModule } from './modules/adaptacion/adaptacion.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { ContenidoModule } from './modules/contenido/contenido.module.js';
import { DocenteModule } from './modules/docente/docente.module.js';
import { PracticaModule } from './modules/practica/practica.module.js';
import { TutorModule } from './modules/tutor/tutor.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validarConfiguracion }),
    DatabaseModule,
    AuthModule, // M1 Acceso y Usuarios
    ContenidoModule, // M2 Catálogo de Contenido
    PracticaModule, // M3 Práctica y Evaluación
    TutorModule, // M4 Tutor IA
    AdaptacionModule, // M5 Adaptación y Perfil
    DocenteModule, // M6 Panel Docente y Analítica
  ],
  controllers: [AppController],
})
export class AppModule {}
