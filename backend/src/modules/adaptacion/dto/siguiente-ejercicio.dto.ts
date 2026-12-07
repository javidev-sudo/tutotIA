import { IsString, Length } from 'class-validator';

export class SiguienteEjercicioDto {
  /** slug de la materia: 'matematica' | 'fisica' | 'programacion' */
  @IsString()
  @Length(2, 50)
  materia: string;
}
