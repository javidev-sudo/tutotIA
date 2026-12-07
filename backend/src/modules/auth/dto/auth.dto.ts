import { IsEnum, IsString, Length, Matches } from 'class-validator';
import { NivelEducativo } from '../../../common/enums/index.js';

/** CU1: el estudiante ingresa con el código del aula y un alias. */
export class IngresoEstudianteDto {
  @IsString()
  @Length(4, 12)
  codigoAula: string;

  @IsString()
  @Length(2, 40)
  nombre: string;
}

export class RegistroDocenteDto {
  @IsString()
  @Length(2, 80)
  nombre: string;

  @IsString()
  @Matches(/^[a-z0-9._-]{3,60}$/i, {
    message: 'usuario: 3–60 caracteres (letras, números, punto, guion)',
  })
  usuario: string;

  @IsString()
  @Length(8, 100)
  clave: string;
}

export class IngresoDocenteDto {
  @IsString()
  usuario: string;

  @IsString()
  clave: string;
}

/** CU3: el estudiante elige su nivel educativo. */
export class ActualizarNivelDto {
  @IsEnum(NivelEducativo)
  nivelEducativo: NivelEducativo;
}

/** CU2: el docente crea un aula. */
export class CrearAulaDto {
  @IsString()
  @Length(2, 100)
  nombre: string;
}
