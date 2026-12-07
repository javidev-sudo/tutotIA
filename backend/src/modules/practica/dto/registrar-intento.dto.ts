import { IsInt, IsOptional, IsPositive, IsString, Length, Max } from 'class-validator';

export class RegistrarIntentoDto {
  @IsInt()
  @IsPositive()
  ejercicioId: number;

  @IsString()
  @Length(1, 8000)
  respuesta: string;

  /** Segundos que tardó desde que vio el ejercicio. */
  @IsOptional()
  @IsInt()
  @IsPositive()
  @Max(86_400)
  duracionSeg?: number;
}
