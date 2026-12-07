import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Usuario } from '../../auth/entities/usuario.entity.js';
import { Ejercicio } from '../../contenido/entities/ejercicio.entity.js';
import { TipoError } from '../../contenido/entities/tipo-error.entity.js';

/** CU9–CU11: cada respuesta que envía un estudiante. */
@Entity('intentos')
@Index(['estudiante', 'ejercicio'])
export class Intento {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Usuario, { nullable: false, onDelete: 'CASCADE' })
  estudiante: Relation<Usuario>;

  @ManyToOne(() => Ejercicio, { nullable: false, onDelete: 'CASCADE' })
  ejercicio: Relation<Ejercicio>;

  @Column({ type: 'text' })
  respuesta: string;

  @Column({ type: 'boolean' })
  correcto: boolean;

  /** CU11: tipo de error detectado (lo completará el Tutor IA). */
  @ManyToOne(() => TipoError, { nullable: true, onDelete: 'SET NULL' })
  tipoError: Relation<TipoError> | null;

  /** Nivel más alto de ayuda recibido antes de este intento (0–3). */
  @Column({ type: 'smallint', default: 0 })
  nivelAyudaUsado: number;

  @Column({ type: 'int', nullable: true })
  duracionSeg: number | null;

  @CreateDateColumn()
  creadoEn: Date;
}
