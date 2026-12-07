import { IsInt, IsOptional, IsPositive, IsString, MaxLength } from 'class-validator';

export class SolicitarAyudaDto {
  @IsInt()
  @IsPositive()
  ejercicioId: number;

  /** Lo que el estudiante lleva escrito (contexto para la IA). */
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  borrador?: string;
}
