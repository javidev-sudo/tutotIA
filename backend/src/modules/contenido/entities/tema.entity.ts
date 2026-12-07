import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  type Relation,
} from 'typeorm';
import { Ejercicio } from './ejercicio.entity.js';
import { Materia } from './materia.entity.js';

@Entity('temas')
@Unique(['materia', 'slug'])
export class Tema {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 80 })
  slug: string;

  @Column({ type: 'varchar', length: 150 })
  nombre: string;

  @ManyToOne(() => Materia, (materia) => materia.temas, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  materia: Relation<Materia>;

  @OneToMany(() => Ejercicio, (ejercicio) => ejercicio.tema)
  ejercicios: Relation<Ejercicio[]>;
}
