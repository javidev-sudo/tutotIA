import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString } from 'class-validator';
import { Dificultad, NivelEducativo } from '../../../common/enums/index.js';

export class FiltroEjerciciosDto {
  /** slug de la materia: 'matematica' | 'fisica' | 'programacion' | 'logica' (Razonamiento) */
  @IsOptional()
  @IsString()
  materia?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  temaId?: number;

  @IsOptional()
  @IsEnum(Dificultad)
  dificultad?: Dificultad;

  @IsOptional()
  @IsEnum(NivelEducativo)
  nivel?: NivelEducativo;
}
