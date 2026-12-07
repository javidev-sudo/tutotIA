import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContenidoService } from '../contenido/contenido.service.js';
import { Intento } from '../practica/entities/intento.entity.js';
import { EnviarMensajeDto } from './dto/enviar-mensaje.dto.js';
import { SolicitarAyudaDto } from './dto/solicitar-ayuda.dto.js';
import {
  AyudaSolicitada,
  NivelAyuda,
  OrigenAyuda,
} from './entities/ayuda-solicitada.entity.js';
import { MensajeTutor, RolMensaje } from './entities/mensaje-tutor.entity.js';
import { ayudaPredefinida, calcularNivelSiguiente, TIPO_AYUDA } from './services/escalera-ayuda.js';
import { GuardarrailService } from './services/guardarrail.service.js';
import { IaService } from './services/ia.service.js';
import { detectarTipoImagen, type ArchivoSubido } from './services/imagen.js';
import { detectarPedidoSolucion, respuestaRespaldo } from './services/respaldo-chat.js';

/** Mensajes previos del chat que se envían a la IA como contexto. */
const HISTORIAL_PARA_IA = 10;

@Injectable()
export class TutorService {
  constructor(
    @InjectRepository(AyudaSolicitada)
    private readonly ayudas: Repository<AyudaSolicitada>,
    @InjectRepository(MensajeTutor)
    private readonly mensajes: Repository<MensajeTutor>,
    /** Solo lectura: cuántas veces intentó el estudiante (dueño: módulo Práctica). */
    @InjectRepository(Intento)
    private readonly intentos: Repository<Intento>,
    private readonly contenido: ContenidoService,
    private readonly ia: IaService,
    private readonly guardarrail: GuardarrailService,
  ) {}

  /** CU13–CU15: entrega el siguiente nivel de ayuda sin revelar la solución antes de tiempo. */
  async solicitarAyuda(estudianteId: number, dto: SolicitarAyudaDto) {
    const ejercicio = await this.contenido.obtenerEjercicioCompleto(dto.ejercicioId);
    const filtro = { estudiante: { id: estudianteId }, ejercicio: { id: ejercicio.id } };

    const [previas, intentosPrevios] = await Promise.all([
      this.ayudas.find({ where: filtro, order: { creadoEn: 'ASC' } }),
      this.intentos.countBy(filtro),
    ]);
    const nivel = calcularNivelSiguiente(previas.length, intentosPrevios);

    let origen = OrigenAyuda.IA;
    let mensaje = await this.ia.generarOrientacion({
      ejercicio,
      nivel,
      borrador: dto.borrador,
      ayudasPrevias: previas.map((a) => a.mensaje),
    });
    if (!mensaje || this.guardarrail.revelaSolucion(mensaje, ejercicio.solucion, nivel)) {
      origen = OrigenAyuda.PREDEFINIDA;
      mensaje = ayudaPredefinida(nivel, ejercicio, intentosPrevios);
    }

    await this.ayudas.save(
      this.ayudas.create({ ...filtro, nivel, mensaje, origen }),
    );

    return {
      nivel,
      tipo: TIPO_AYUDA[nivel],
      mensaje,
      origen,
      esUltimoNivel: nivel === NivelAyuda.EXPLICACION,
    };
  }

  /** Historial de ayudas del estudiante en un ejercicio (para el chat). */
  historial(estudianteId: number, ejercicioId: number) {
    return this.ayudas.find({
      where: { estudiante: { id: estudianteId }, ejercicio: { id: ejercicioId } },
      order: { creadoEn: 'ASC' },
    });
  }

  /**
   * CU16–CU17: chat socrático. La IA responde con el contexto del ejercicio, los intentos
   * y la conversación; el guardarraíl revisa la respuesta y, si falla, se usa un respaldo.
   */
  async conversar(estudianteId: number, dto: EnviarMensajeDto, archivo?: ArchivoSubido) {
    // CU16: la foto del procedimiento es opcional; se valida su tipo real por los bytes.
    const tipoImagen = archivo ? detectarTipoImagen(archivo.buffer) : null;
    if (archivo && !tipoImagen) {
      throw new BadRequestException('La foto debe ser una imagen JPG, PNG o WebP.');
    }
    const texto = dto.mensaje?.trim() || (archivo ? 'Te envío una foto de mi procedimiento.' : '');
    if (!texto) throw new BadRequestException('Escribe un mensaje o adjunta una foto.');

    const ejercicio = await this.contenido.obtenerEjercicioCompleto(dto.ejercicioId);
    const filtro = { estudiante: { id: estudianteId }, ejercicio: { id: ejercicio.id } };
    const imagen = archivo && tipoImagen ? { datos: archivo.buffer, tipo: tipoImagen } : undefined;

    const [previos, ultimosIntentos] = await Promise.all([
      this.mensajes.find({ where: filtro, order: { creadoEn: 'DESC' }, take: HISTORIAL_PARA_IA }),
      this.intentos.find({ where: filtro, order: { creadoEn: 'DESC' }, take: 5 }),
    ]);
    const historial = previos.reverse();

    const respuestaIa = await this.ia.responderChat({
      ejercicio,
      intentos: ultimosIntentos.reverse().map((i) => i.respuesta),
      historial: historial.map((m) => ({ rol: m.rol, contenido: m.contenido })),
      mensaje: texto,
      imagen,
    });

    const pideSolucion = respuestaIa?.pideSolucion ?? detectarPedidoSolucion(texto);
    // El chat nunca revela la solución: se valida como si fuera una pregunta orientadora (nivel 2).
    const bloqueado =
      respuestaIa !== null &&
      this.guardarrail.revelaSolucion(respuestaIa.mensaje, ejercicio.solucion, NivelAyuda.PREGUNTA);

    let contenido: string;
    let origen: OrigenAyuda;
    if (respuestaIa && !bloqueado) {
      contenido = respuestaIa.mensaje;
      origen = OrigenAyuda.IA;
    } else {
      const orientacion = respuestaRespaldo(
        ejercicio.pistas,
        historial.filter((m) => m.rol === RolMensaje.TUTOR).map((m) => m.contenido),
        pideSolucion,
      );
      // Sin IA no se puede leer la foto: se avisa y se orienta con el banco.
      contenido =
        imagen && !respuestaIa
          ? `Ahora no puedo revisar tu foto. Escríbeme el paso en el que tienes dudas. ${orientacion}`
          : orientacion;
      origen = OrigenAyuda.PREDEFINIDA;
    }

    const [, respuesta] = await this.mensajes.save([
      this.mensajes.create({
        ...filtro,
        rol: RolMensaje.ESTUDIANTE,
        contenido: texto,
        pideSolucion,
        imagen: imagen?.datos ?? null,
        imagenTipo: imagen?.tipo ?? null,
      }),
      this.mensajes.create({ ...filtro, rol: RolMensaje.TUTOR, contenido, origen, bloqueado }),
    ]);

    return {
      id: respuesta.id,
      rol: RolMensaje.TUTOR,
      contenido,
      origen,
      pideSolucion,
      creadoEn: respuesta.creadoEn,
    };
  }

  /** CU16: conversación del estudiante en un ejercicio. */
  async chat(estudianteId: number, ejercicioId: number) {
    const mensajes = await this.mensajes.find({
      where: { estudiante: { id: estudianteId }, ejercicio: { id: ejercicioId } },
      select: { id: true, rol: true, contenido: true, origen: true, imagenTipo: true, creadoEn: true },
      order: { creadoEn: 'ASC', id: 'ASC' },
    });
    return mensajes.map(({ imagenTipo, ...m }) => ({ ...m, tieneImagen: imagenTipo !== null }));
  }

  /** CU16: foto adjunta a un mensaje. Solo la puede ver el estudiante que la envió. */
  async imagenDeMensaje(estudianteId: number, mensajeId: number) {
    const mensaje = await this.mensajes.findOne({
      where: { id: mensajeId, estudiante: { id: estudianteId } },
      select: { id: true, imagen: true, imagenTipo: true },
    });
    if (!mensaje?.imagen || !mensaje.imagenTipo) throw new NotFoundException('Imagen no encontrada');
    return { datos: mensaje.imagen, tipo: mensaje.imagenTipo };
  }

  /** Nivel más alto de ayuda usado (lo consume Práctica al registrar un intento). */
  async nivelAyudaUsado(estudianteId: number, ejercicioId: number): Promise<number> {
    const max = await this.ayudas.maximum('nivel', {
      estudiante: { id: estudianteId },
      ejercicio: { id: ejercicioId },
    });
    return max ?? 0;
  }
}
