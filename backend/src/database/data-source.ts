import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { opcionesBaseDeDatos } from './opciones.js';

/**
 * DataSource para el CLI de TypeORM y los seeds (se ejecuta compilado desde dist/).
 * Uso: npm run migration:generate --name=Nombre | npm run migration:run | npm run seed
 */
try {
  // dist/database/data-source.js → backend/.env
  process.loadEnvFile(`${import.meta.dirname}/../../.env`);
} catch {
  // Sin .env: se usan las variables de entorno del sistema.
}

export default new DataSource(opcionesBaseDeDatos(process.env.DATABASE_URL));
