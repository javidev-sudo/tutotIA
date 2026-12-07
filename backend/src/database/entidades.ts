import { PerfilTema } from '../modules/adaptacion/entities/perfil-tema.entity.js';
import { Aula } from '../modules/auth/entities/aula.entity.js';
import { Usuario } from '../modules/auth/entities/usuario.entity.js';
import { Ejercicio } from '../modules/contenido/entities/ejercicio.entity.js';
import { Materia } from '../modules/contenido/entities/materia.entity.js';
import { Tema } from '../modules/contenido/entities/tema.entity.js';
import { TipoError } from '../modules/contenido/entities/tipo-error.entity.js';
import { Intento } from '../modules/practica/entities/intento.entity.js';
import { AyudaSolicitada } from '../modules/tutor/entities/ayuda-solicitada.entity.js';
import { MensajeTutor } from '../modules/tutor/entities/mensaje-tutor.entity.js';

/**
 * Registro central de entidades (lo usan la app y el CLI de migraciones).
 * Al crear una entidad nueva en cualquier módulo, agrégala aquí.
 */
export const ENTIDADES = [
  // M1 Acceso
  Usuario,
  Aula,
  // M2 Contenido
  Materia,
  Tema,
  TipoError,
  Ejercicio,
  // M3 Práctica
  Intento,
  // M4 Tutor
  AyudaSolicitada,
  MensajeTutor,
  // M5 Adaptación
  PerfilTema,
];
