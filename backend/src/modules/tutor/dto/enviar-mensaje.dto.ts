import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsPositive, IsString, MaxLength } from 'class-validator';

/**
 * CU16: mensaje del estudiante al tutor. Llega como JSON o como multipart/form-data
 * cuando adjunta una foto de su procedimiento (campo "imagen").
 * El texto es opcional si hay foto; el servicio valida que venga al menos uno.
 */
export class EnviarMensajeDto {
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  ejercicioId: number;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  mensaje?: string;
}
