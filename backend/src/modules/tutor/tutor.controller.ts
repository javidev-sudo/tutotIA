import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Roles, UsuarioActual, type UsuarioSesion } from '../../common/decorators/index.js';
import { Rol } from '../../common/enums/index.js';
import { EnviarMensajeDto } from './dto/enviar-mensaje.dto.js';
import { SolicitarAyudaDto } from './dto/solicitar-ayuda.dto.js';
import { TAMANO_MAXIMO_IMAGEN, type ArchivoSubido } from './services/imagen.js';
import { TutorService } from './tutor.service.js';

/** M4 Tutor IA — CU13–CU17. */
@Roles(Rol.ESTUDIANTE)
@Controller('tutor')
export class TutorController {
  constructor(private readonly tutor: TutorService) {}

  /** CU13–CU14: botón "Necesito ayuda". */
  @Post('ayuda')
  solicitarAyuda(@UsuarioActual() usuario: UsuarioSesion, @Body() dto: SolicitarAyudaDto) {
    return this.tutor.solicitarAyuda(usuario.id, dto);
  }

  /**
   * CU16–CU17: enviar un mensaje al tutor. Acepta JSON, o multipart/form-data con una
   * foto del procedimiento en el campo "imagen" (máximo 5 MB, se guarda en memoria).
   */
  @Post('chat')
  @UseInterceptors(
    FileInterceptor('imagen', { limits: { fileSize: TAMANO_MAXIMO_IMAGEN, files: 1, fields: 5 } }),
  )
  conversar(
    @UsuarioActual() usuario: UsuarioSesion,
    @Body() dto: EnviarMensajeDto,
    @UploadedFile() imagen?: ArchivoSubido,
  ) {
    return this.tutor.conversar(usuario.id, dto, imagen);
  }

  /** CU16: conversación en un ejercicio. */
  @Get('ejercicios/:ejercicioId/chat')
  chat(
    @UsuarioActual() usuario: UsuarioSesion,
    @Param('ejercicioId', ParseIntPipe) ejercicioId: number,
  ) {
    return this.tutor.chat(usuario.id, ejercicioId);
  }

  /** CU16: foto adjunta a un mensaje propio. */
  @Get('mensajes/:mensajeId/imagen')
  async imagen(
    @UsuarioActual() usuario: UsuarioSesion,
    @Param('mensajeId', ParseIntPipe) mensajeId: number,
  ) {
    const { datos, tipo } = await this.tutor.imagenDeMensaje(usuario.id, mensajeId);
    return new StreamableFile(datos, { type: tipo, disposition: 'inline' });
  }

  @Get('ejercicios/:ejercicioId/historial')
  historial(
    @UsuarioActual() usuario: UsuarioSesion,
    @Param('ejercicioId', ParseIntPipe) ejercicioId: number,
  ) {
    return this.tutor.historial(usuario.id, ejercicioId);
  }
}
