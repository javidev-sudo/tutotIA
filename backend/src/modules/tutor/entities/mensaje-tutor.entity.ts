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
import { OrigenAyuda } from './ayuda-solicitada.entity.js';

export enum RolMensaje {
  ESTUDIANTE = 'estudiante',
  TUTOR = 'tutor',
}

/** CU16–CU17: mensajes del chat socrático entre el estudiante y el tutor, por ejercicio. */
@Entity('mensajes_tutor')
@Index(['estudiante', 'ejercicio'])
export class MensajeTutor {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Usuario, { nullable: false, onDelete: 'CASCADE' })
  estudiante: Relation<Usuario>;

  @ManyToOne(() => Ejercicio, { nullable: false, onDelete: 'CASCADE' })
  ejercicio: Relation<Ejercicio>;

  @Column({ type: 'enum', enum: RolMensaje })
  rol: RolMensaje;

  @Column({ type: 'text' })
  contenido: string;

  /** Solo mensajes del tutor: IA o respaldo predefinido. */
  @Column({ type: 'enum', enum: OrigenAyuda, nullable: true })
  origen: OrigenAyuda | null;

  /** El guardarraíl reemplazó la respuesta de la IA porque revelaba la solución (CU15). */
  @Column({ type: 'boolean', default: false })
  bloqueado: boolean;

  /** El estudiante pidió la solución directa (CU17). */
  @Column({ type: 'boolean', default: false })
  pideSolucion: boolean;

  /** Foto del procedimiento que adjuntó el estudiante (CU16). No se carga salvo que se pida. */
  @Column({ type: 'bytea', nullable: true, select: false })
  imagen: Buffer | null;

  /** Tipo MIME de la foto (image/jpeg, image/png o image/webp). */
  @Column({ type: 'varchar', length: 20, nullable: true })
  imagenTipo: string | null;

  @CreateDateColumn()
  creadoEn: Date;
}
