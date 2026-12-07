import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { opcionesBaseDeDatos } from './opciones.js';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        opcionesBaseDeDatos(config.get<string>('DATABASE_URL')),
    }),
  ],
})
export class DatabaseModule {}
