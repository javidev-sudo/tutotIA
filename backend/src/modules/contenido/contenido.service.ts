import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, MoreThanOrEqual, Repository, type DeepPartial, type FindOptionsWhere } from 'typeorm';
import { Dificultad } from '../../common/enums/index.js';
import { FiltroEjerciciosDto } from './dto/filtro-ejercicios.dto.js';
import { Ejercicio } from './entities/ejercicio.entity.js';
import { Materia } from './entities/materia.entity.js';
import { Tema } from './entities/tema.entity.js';
import { TipoError } from './entities/tipo-error.entity.js';

@Injectable()
export class ContenidoService {
  constructor(
    @InjectRepository(Materia)
    private readonly materias: Repository<Materia>,
    @InjectRepository(Ejercicio)
    private readonly ejercicios: Repository<Ejercicio>,
    @InjectRepository(TipoError)
    private readonly errores: Repository<TipoError>,
  ) {}

  /** CU5: materias con sus temas. */
  listarMaterias(): Promise<Materia[]> {
    return this.materias.find({
      relations: { temas: true },
      order: { id: 'ASC', temas: { id: 'ASC' } },
    });
  }

  /** CU5/CU7: ejercicios filtrados, sin solución, pasos ni pistas (select: false). */
  listarEjercicios(filtro: FiltroEjerciciosDto): Promise<Ejercicio[]> {
    // TypeORM 1.x no admite valores undefined en el where: solo se agregan los filtros presentes.
    const where: FindOptionsWhere<Ejercicio> = { generadoPorIa: false };
    if (filtro.dificultad) where.dificultad = filtro.dificultad;
    if (filtro.nivel) where.nivelEducativo = filtro.nivel;
    const tema: FindOptionsWhere<Tema> = {};
    if (filtro.temaId) tema.id = filtro.temaId;
    if (filtro.materia) tema.materia = { slug: filtro.materia };
    if (Object.keys(tema).length) where.tema = tema;

    return this.ejercicios.find({
      where,
      relations: { tema: { materia: true } },
      order: { id: 'ASC' },
    });
  }

  async obtenerEjercicio(id: number): Promise<Ejercicio> {
    const ejercicio = await this.ejercicios.findOne({
      where: { id },
      relations: { tema: { materia: true } },
    });
    if (!ejercicio) {
      throw new NotFoundException(`Ejercicio ${id} no encontrado`);
    }
    return ejercicio;
  }

  /** Uso interno (Adaptación): ejercicios candidatos de una materia y dificultad. */
  buscarCandidatos(materiaSlug: string, dificultad: Dificultad): Promise<Ejercicio[]> {
    return this.ejercicios.find({
      where: { generadoPorIa: false, dificultad, tema: { materia: { slug: materiaSlug } } },
      relations: { tema: { materia: true } },
      order: { id: 'ASC' },
    });
  }

  /** Uso interno (Adaptación, CU20): ejercicios de la materia que trabajan un tipo de error. */
  buscarPorTipoError(materiaSlug: string, codigoError: string): Promise<Ejercicio[]> {
    return this.ejercicios.find({
      where: {
        generadoPorIa: false,
        tema: { materia: { slug: materiaSlug } },
        erroresComunes: { codigo: codigoError },
      },
      relations: { tema: { materia: true }, erroresComunes: true },
      order: { id: 'ASC' },
    });
  }

  // ---------- CU22: ejercicios creados por la IA para un estudiante ----------

  temasDeMateria(materiaSlug: string): Promise<Tema[]> {
    return this.materias
      .findOne({ where: { slug: materiaSlug }, relations: { temas: true } })
      .then((m) => m?.temas ?? []);
  }

  /** Errores de la materia más los generales. */
  tiposDeError(materiaSlug: string): Promise<TipoError[]> {
    return this.errores.find({ where: [{ materia: { slug: materiaSlug } }, { materia: IsNull() }] });
  }

  /** Enunciados del banco y los últimos creados para el estudiante, para no repetirlos. */
  async enunciadosConocidos(estudianteId: number, temaId: number): Promise<string[]> {
    const [banco, propios] = await Promise.all([
      this.ejercicios.find({ where: { tema: { id: temaId }, generadoPorIa: false }, select: { id: true, enunciado: true } }),
      this.ejercicios.find({
        where: { tema: { id: temaId }, generadoPara: { id: estudianteId } },
        select: { id: true, enunciado: true },
        order: { id: 'DESC' },
        take: 10,
      }),
    ]);
    return [...banco, ...propios].map((e) => e.enunciado);
  }

  contarGeneradosHoy(estudianteId: number): Promise<number> {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return this.ejercicios.countBy({ generadoPara: { id: estudianteId }, creadoEn: MoreThanOrEqual(hoy) });
  }

  /** Guarda el ejercicio y lo devuelve sin solución, pasos ni pistas. */
  async guardarGenerado(estudianteId: number, datos: DeepPartial<Ejercicio>): Promise<Ejercicio> {
    const { id } = await this.ejercicios.save(
      this.ejercicios.create({ ...datos, generadoPorIa: true, generadoPara: { id: estudianteId } }),
    );
    return this.obtenerEjercicio(id);
  }

  /**
   * Uso interno (Práctica / Tutor): incluye solución, pasos, pistas y errores comunes.
   * NUNCA exponer este resultado directamente en un controlador.
   */
  async obtenerEjercicioCompleto(id: number): Promise<Ejercicio> {
    const ejercicio = await this.ejercicios
      .createQueryBuilder('e')
      .addSelect(['e.solucion', 'e.pasos', 'e.pistas'])
      .leftJoinAndSelect('e.tema', 'tema')
      .leftJoinAndSelect('tema.materia', 'materia')
      .leftJoinAndSelect('e.erroresComunes', 'error')
      .where('e.id = :id', { id })
      .getOne();
    if (!ejercicio) {
      throw new NotFoundException(`Ejercicio ${id} no encontrado`);
    }
    return ejercicio;
  }
}
