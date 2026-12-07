import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
  type Relation,
} from 'typeorm';
import { Dificultad } from '../../../common/enums/index.js';
import { Usuario } from '../../auth/entities/usuario.entity.js';
import { Tema } from '../../contenido/entities/tema.entity.js';

/** CU18: desempeño del estudiante en un tema; base para ajustar la dificultad. */
@Entity('perfiles_tema')
@Unique(['estudiante', 'tema'])
export class PerfilTema {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Usuario, { nullable: false, onDelete: 'CASCADE' })
  estudiante: Relation<Usuario>;

  @ManyToOne(() => Tema, { nullable: false, onDelete: 'CASCADE' })
  tema: Relation<Tema>;

  @Column({ type: 'enum', enum: Dificultad, default: Dificultad.FACIL })
  dificultadActual: Dificultad;

  @Column({ type: 'int', default: 0 })
  aciertos: number;

  @Column({ type: 'int', default: 0 })
  fallos: number;

  @Column({ type: 'int', default: 0 })
  ayudasUsadas: number;

  @Column({ type: 'int', default: 0 })
  aciertosSeguidosSinAyuda: number;

  @Column({ type: 'int', default: 0 })
  fallosSeguidos: number;

  @UpdateDateColumn()
  actualizadoEn: Date;
}
