import 'reflect-metadata';
import { DataSource, type DataSourceOptions } from 'typeorm';
import { env } from '../config/env';
import { LA_PAZ_OFFSET_ISO } from '../common/utils/datetime';
import { entities } from '../entities';

export function buildDataSourceOptions(): DataSourceOptions {
  const base = {
    type: 'mysql' as const,
    entities,
    synchronize: false,
    migrations: [],
    timezone: LA_PAZ_OFFSET_ISO,
    charset: 'utf8mb4_unicode_ci',
    logging: false,
    extra: {
      decimalNumbers: true,
      allowPublicKeyRetrieval: true,
    },
  };

  // El hosting puede inyectar la BD como `DATABASE_URL`; en local se usan las
  // variables DB_* del .env.
  return (env.databaseUrl
    ? { ...base, url: env.databaseUrl }
    : {
        ...base,
        host: env.dbHost,
        port: env.dbPort,
        username: env.dbUsername,
        password: env.dbPassword,
        database: env.dbDatabase,
      }) as DataSourceOptions;
}

/** Instancia usada por la CLI `npm run seed` y por `npm run typeorm`. */
export const AppDataSource = new DataSource(buildDataSourceOptions());
