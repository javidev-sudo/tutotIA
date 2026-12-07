import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Usuario } from './usuario.entity.js';

/** CU2: aula creada por un docente; los estudiantes ingresan con su código. */
@Entity('aulas')
export class Aula {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  nombre: string;

  /** Código corto que el docente comparte (ej. "K7P3QX"). */
  @Column({ type: 'varchar', length: 12, unique: true })
  codigo: string;

  @ManyToOne(() => Usuario, { nullable: false, onDelete: 'CASCADE' })
  docente: Relation<Usuario>;

  @OneToMany(() => Usuario, (usuario) => usuario.aula)
  estudiantes: Relation<Usuario[]>;

  @CreateDateColumn()
  creadoEn: Date;
}
