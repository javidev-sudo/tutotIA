import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolesGuard } from '../../common/guards/roles.guard.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { Aula } from './entities/aula.entity.js';
import { Usuario } from './entities/usuario.entity.js';
import { SesionGuard } from './guards/sesion.guard.js';

/** M1 Acceso y Usuarios — CU1–CU4: ingreso con código de aula, aulas, nivel, roles. */
@Module({
  imports: [TypeOrmModule.forFeature([Usuario, Aula])],
  controllers: [AuthController],
  providers: [
    AuthService,
    // Orden: primero se valida la sesión, luego el rol.
    { provide: APP_GUARD, useClass: SesionGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
  exports: [AuthService],
})
export class AuthModule {}
