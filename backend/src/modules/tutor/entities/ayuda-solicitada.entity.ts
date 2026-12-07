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

/** Escalera de ayuda: 1 pista → 2 pregunta orientadora → 3 explicación del procedimiento. */
export enum NivelAyuda {
  PISTA = 1,
  PREGUNTA = 2,
  EXPLICACION = 3,
}

export enum OrigenAyuda {
  /** Generada por Gemini (Vertex AI). */
  IA = 'ia',
  /** Pista pre-redactada del banco de ejercicios (fallback). */
  PREDEFINIDA = 'predefinida',
}

/** CU13–CU14: cada ayuda que recibe un estudiante en un ejercicio. */
@Entity('ayudas_solicitadas')
@Index(['estudiante', 'ejercicio'])
export class AyudaSolicitada {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Usuario, { nullable: false, onDelete: 'CASCADE' })
  estudiante: Relation<Usuario>;

  @ManyToOne(() => Ejercicio, { nullable: false, onDelete: 'CASCADE' })
  ejercicio: Relation<Ejercicio>;

  @Column({ type: 'smallint' })
  nivel: NivelAyuda;

  @Column({ type: 'text' })
  mensaje: string;

  @Column({ type: 'enum', enum: OrigenAyuda })
  origen: OrigenAyuda;

  @CreateDateColumn()
  creadoEn: Date;
}
