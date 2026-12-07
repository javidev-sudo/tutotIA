import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdaptacionService } from '../adaptacion/adaptacion.service.js';
import { ContenidoService } from '../contenido/contenido.service.js';
import { IaService } from '../tutor/services/ia.service.js';
import { TutorService } from '../tutor/tutor.service.js';
import { TipoRespuesta } from '../contenido/entities/ejercicio.entity.js';
import { RegistrarIntentoDto } from './dto/registrar-intento.dto.js';
import { Intento } from './entities/intento.entity.js';
import { EjecutorJavaService } from './services/ejecutor-java.service.js';
import type { ResultadoCaso } from './services/programa-java.js';
import { VerificadorService } from './services/verificador.service.js';

@Injectable()
export class PracticaService {
  constructor(
    @InjectRepository(Intento)
    private readonly intentos: Repository<Intento>,
    private readonly contenido: ContenidoService,
    private readonly verificador: VerificadorService,
    private readonly ejecutorJava: EjecutorJavaService,
    private readonly tutor: TutorService,
    private readonly ia: IaService,
    private readonly adaptacion: AdaptacionService,
  ) {}

  /** CU9–CU11: verifica la respuesta, la guarda y actualiza el perfil adaptativo. */
  async registrarIntento(estudianteId: number, dto: RegistrarIntentoDto) {
    const ejercicio = await this.contenido.obtenerEjercicioCompleto(dto.ejercicioId);
    // CU10: el código se compila y ejecuta en un contenedor; el resto se verifica directamente.
    let casos: ResultadoCaso[] | undefined;
    let correcto: boolean;
    let observacion: string | null;
    if (ejercicio.tipoRespuesta === TipoRespuesta.CODIGO) {
      ({ correcto, observacion, casos } = await this.ejecutorJava.verificar(ejercicio, dto.respuesta));
    } else {
      ({ correcto, observacion } = this.verificador.verificar(ejercicio, dto.respuesta));
    }
    const [nivelAyudaUsado, codigoError] = await Promise.all([
      this.tutor.nivelAyudaUsado(estudianteId, ejercicio.id),
      // CU11: solo se clasifica el error si la respuesta es incorrecta.
      correcto ? Promise.resolve(null) : this.ia.clasificarError(ejercicio, dto.respuesta),
    ]);
    const tipoError = ejercicio.erroresComunes.find((e) => e.codigo === codigoError) ?? null;

    const intento = await this.intentos.save(
      this.intentos.create({
        estudiante: { id: estudianteId },
        ejercicio: { id: ejercicio.id },
        respuesta: dto.respuesta,
        correcto,
        nivelAyudaUsado,
        tipoError,
        duracionSeg: dto.duracionSeg ?? null,
      }),
    );

    await this.adaptacion.registrarResultado(estudianteId, ejercicio.tema.id, {
      correcto,
      nivelAyuda: nivelAyudaUsado,
    });

    return {
      intentoId: intento.id,
      correcto,
      observacion,
      ...(casos ? { casos } : {}),
      tipoError: tipoError ? { codigo: tipoError.codigo, nombre: tipoError.nombre } : null,
      mensaje: correcto
        ? '¡Correcto! Buen trabajo.'
        : 'Todavía no es correcto. Revisa tu procedimiento o pide una pista.',
    };
  }

  /** Intentos del estudiante en un ejercicio. */
  intentosDeEjercicio(estudianteId: number, ejercicioId: number) {
    return this.intentos.find({
      where: { estudiante: { id: estudianteId }, ejercicio: { id: ejercicioId } },
      order: { creadoEn: 'ASC' },
    });
  }

  /** CU12: progreso del estudiante por materia. */
  async progreso(estudianteId: number) {
    const filas = await this.intentos
      .createQueryBuilder('i')
      .innerJoin('i.ejercicio', 'e')
      .innerJoin('e.tema', 't')
      .innerJoin('t.materia', 'm')
      .where('i.estudianteId = :estudianteId', { estudianteId })
      .select('m.slug', 'materia')
      .addSelect('m.nombre', 'nombre')
      .addSelect('COUNT(*)::int', 'intentos')
      .addSelect('COUNT(*) FILTER (WHERE i.correcto)::int', 'correctos')
      .addSelect('COUNT(DISTINCT e.id) FILTER (WHERE i.correcto)::int', 'ejerciciosResueltos')
      .groupBy('m.slug')
      .addGroupBy('m.nombre')
      .getRawMany<{
        materia: string;
        nombre: string;
        intentos: number;
        correctos: number;
        ejerciciosResueltos: number;
      }>();
    return filas;
  }
}
