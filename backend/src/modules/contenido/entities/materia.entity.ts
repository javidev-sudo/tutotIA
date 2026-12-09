import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Tema } from './tema.entity.js';

@Entity('materias')
export class Materia {
  @PrimaryGeneratedColumn()
  id: number;

  /** Identificador legible: 'matematica', 'fisica', 'programacion', 'logica' (Razonamiento). */
  @Column({ type: 'varchar', length: 50, unique: true })
  slug: string;

  @Column({ type: 'varchar', length: 100 })
  nombre: string;

  @OneToMany(() => Tema, (tema) => tema.materia)
  temas: Relation<Tema[]>;
}
