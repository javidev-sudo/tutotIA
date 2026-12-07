import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Materia } from './materia.entity.js';

/** Catálogo de errores típicos (signo, despeje, unidades, off-by-one, sintaxis...). */
@Entity('tipos_error')
export class TipoError {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 60, unique: true })
  codigo: string;

  @Column({ type: 'varchar', length: 120 })
  nombre: string;

  @Column({ type: 'text' })
  descripcion: string;

  /** null = error transversal a todas las materias. */
  @ManyToOne(() => Materia, { nullable: true, onDelete: 'CASCADE' })
  materia: Relation<Materia> | null;
}
