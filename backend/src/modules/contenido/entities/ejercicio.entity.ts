import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Dificultad, NivelEducativo } from '../../../common/enums/index.js';
import { Usuario } from '../../auth/entities/usuario.entity.js';
import { Tema } from './tema.entity.js';
import { TipoError } from './tipo-error.entity.js';

export enum TipoRespuesta {
  /** Se compara numéricamente con tolerancia. */
  NUMERICA = 'numerica',
  /** Texto corto normalizado (ej. "x = 3"). */
  TEXTO = 'texto',
  /** Código evaluado con casos de prueba. */
  CODIGO = 'codigo',
}

/** Datos para verificar la respuesta de forma determinista (módulo Práctica). */
export interface SolucionEjercicio {
  /** Valor esperado (numérico o texto). */
  valor?: number | string;
  /** Tolerancia absoluta para respuestas numéricas. */
  tolerancia?: number;
  /** Unidad esperada (física). */
  unidad?: string;
  /** Casos de prueba para ejercicios de programación. */
  casos?: { entrada: string; salidaEsperada: string }[];
}

@Entity('ejercicios')
export class Ejercicio {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text' })
  enunciado: string;

  @Column({ type: 'enum', enum: Dificultad })
  dificultad: Dificultad;

  @Column({ type: 'enum', enum: NivelEducativo })
  nivelEducativo: NivelEducativo;

  @Column({ type: 'enum', enum: TipoRespuesta })
  tipoRespuesta: TipoRespuesta;

  // --- Campos ocultos al estudiante: select: false para no filtrarlos por accidente ---

  @Column({ type: 'jsonb', select: false })
  solucion: SolucionEjercicio;

  /** Pasos del procedimiento (se usan en la explicación, nivel 3 de ayuda). */
  @Column({ type: 'jsonb', select: false, default: () => "'[]'" })
  pasos: string[];

  /** Pistas pre-redactadas (fallback si la IA no está disponible). */
  @Column({ type: 'jsonb', select: false, default: () => "'[]'" })
  pistas: string[];

  @ManyToOne(() => Tema, (tema) => tema.ejercicios, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  tema: Relation<Tema>;

  @ManyToMany(() => TipoError)
  @JoinTable({ name: 'ejercicio_errores_comunes' })
  erroresComunes: Relation<TipoError[]>;

  /** CU22: creado por la IA para un estudiante. No forma parte del banco común. */
  @Column({ type: 'boolean', default: false })
  generadoPorIa: boolean;

  @ManyToOne(() => Usuario, { nullable: true, onDelete: 'CASCADE' })
  generadoPara: Relation<Usuario> | null;

  @CreateDateColumn()
  creadoEn: Date;
}
