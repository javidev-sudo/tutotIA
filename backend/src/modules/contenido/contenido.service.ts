import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, type FindOptionsWhere } from 'typeorm';
import { Dificultad } from '../../common/enums/index.js';
import { FiltroEjerciciosDto } from './dto/filtro-ejercicios.dto.js';
import { Ejercicio } from './entities/ejercicio.entity.js';
import { Materia } from './entities/materia.entity.js';
import { Tema } from './entities/tema.entity.js';

@Injectable()
export class ContenidoService {
  constructor(
    @InjectRepository(Materia)
    private readonly materias: Repository<Materia>,
    @InjectRepository(Ejercicio)
    private readonly ejercicios: Repository<Ejercicio>,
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
    const where: FindOptionsWhere<Ejercicio> = {};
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
      where: { dificultad, tema: { materia: { slug: materiaSlug } } },
      relations: { tema: { materia: true } },
      order: { id: 'ASC' },
    });
  }

  /** Uso interno (Adaptación, CU20): ejercicios de la materia que trabajan un tipo de error. */
  buscarPorTipoError(materiaSlug: string, codigoError: string): Promise<Ejercicio[]> {
    return this.ejercicios.find({
      where: { tema: { materia: { slug: materiaSlug } }, erroresComunes: { codigo: codigoError } },
      relations: { tema: { materia: true }, erroresComunes: true },
      order: { id: 'ASC' },
    });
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
