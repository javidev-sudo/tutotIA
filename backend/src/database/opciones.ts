import type { DataSourceOptions } from 'typeorm';
import { ENTIDADES } from './entidades.js';

/**
 * Opciones compartidas entre la app Nest y el CLI de TypeORM (migraciones).
 * Las migraciones se cargan desde el código compilado en dist/.
 */
export function opcionesBaseDeDatos(url: string | undefined): DataSourceOptions {
  if (!url) {
    throw new Error('Falta DATABASE_URL en el archivo .env');
  }
  return {
    type: 'postgres',
    url,
    entities: ENTIDADES,
    migrations: [`${import.meta.dirname}/migrations/*.js`],
    synchronize: false,
    logging: ['error', 'warn'],
  };
}
