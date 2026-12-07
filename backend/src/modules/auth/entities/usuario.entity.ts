import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { NivelEducativo, Rol } from '../../../common/enums/index.js';
import { Aula } from './aula.entity.js';

/**
 * Estudiante o docente. Los estudiantes son anónimos (solo alias + aula) para
 * proteger a menores de edad; los docentes ingresan con usuario y clave.
 */
@Entity('usuarios')
@Index(['aula', 'nombre'], { unique: true, where: '"aulaId" IS NOT NULL' })
export class Usuario {
  @PrimaryGeneratedColumn()
  id: number;

  /** Alias del estudiante o nombre del docente. */
  @Column({ type: 'varchar', length: 80 })
  nombre: string;

  @Column({ type: 'enum', enum: Rol })
  rol: Rol;

  /** Solo docentes: usuario de ingreso. */
  @Column({ type: 'varchar', length: 60, unique: true, nullable: true })
  usuario: string | null;

  /** Solo docentes: hash scrypt de la clave. */
  @Column({ type: 'varchar', length: 200, nullable: true, select: false })
  claveHash: string | null;

  /** Solo estudiantes (CU3). */
  @Column({ type: 'enum', enum: NivelEducativo, nullable: true })
  nivelEducativo: NivelEducativo | null;

  /** Solo estudiantes: aula a la que ingresó con el código. */
  @ManyToOne(() => Aula, (aula) => aula.estudiantes, { nullable: true, onDelete: 'CASCADE' })
  aula: Relation<Aula> | null;

  /** SHA-256 del token de sesión vigente. */
  @Column({ type: 'varchar', length: 64, unique: true, nullable: true, select: false })
  tokenHash: string | null;

  @CreateDateColumn()
  creadoEn: Date;
}
