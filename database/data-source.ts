import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';
import { DataSource } from 'typeorm';
import { User } from '../apps/auth/src/users/user.entity.js';
import { requiredEnv } from './environment.js';

config({
  path: fileURLToPath(new URL('../.env', import.meta.url)),
});

export default new DataSource({
  type: 'postgres',
  host: requiredEnv('DB_HOST'),
  port: Number(requiredEnv('DB_PORT')),
  database: requiredEnv('DB_NAME'),
  username: requiredEnv('MIGRATION_DB_USER'),
  password: requiredEnv('MIGRATION_DB_PASSWORD'),

  schema: 'public',
  migrationsTableName: 'migrations',

  entities: [User],
  migrations: [
    fileURLToPath(new URL('./migrations/*.ts', import.meta.url)).replaceAll(
      '\\',
      '/',
    ),
  ],

  uuidExtension: 'pgcrypto',
  installExtensions: false,
  synchronize: false,
});
