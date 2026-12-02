import type { MigrationInterface, QueryRunner } from 'typeorm';
import { requiredEnv } from '../environment.js';

function quoteIdentifier(value: string): string {
  return `"${value.replaceAll('"', '""')}"`;
}

export class InitializeAuth1796279863000 implements MigrationInterface {
  name = 'InitializeAuth1796279863000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const username = requiredEnv('AUTH_DB_USER');
    const password = requiredEnv('AUTH_DB_PASSWORD');
    const schema = quoteIdentifier(requiredEnv('AUTH_DB_SCHEMA'));
    const role = quoteIdentifier(username);
    const [context] = await queryRunner.query(
      'SELECT current_database() AS database, current_user AS migration_role',
    );
    const database = quoteIdentifier(context.database);
    const migrationRole = quoteIdentifier(context.migration_role);

    const roles = await queryRunner.query(
      'SELECT 1 FROM pg_roles WHERE rolname = $1',
      [username],
    );

    if (roles.length === 0) {
      await queryRunner.query(`CREATE ROLE ${role} LOGIN`);
    }

    // Keep the password out of TypeORM's SQL query logs using the same connection.
    const connection = await queryRunner.connect();
    const result = await connection.query(
      "SELECT format('ALTER ROLE %I LOGIN PASSWORD %L', $1::text, $2::text) AS statement",
      [username, password],
    );
    await connection.query(result.rows[0].statement);

    await queryRunner.query(`REVOKE ALL ON DATABASE ${database} FROM PUBLIC`);
    await queryRunner.query('REVOKE CREATE ON SCHEMA public FROM PUBLIC');
    await queryRunner.query(`GRANT CONNECT ON DATABASE ${database} TO ${role}`);
    await queryRunner.query(
      `CREATE SCHEMA IF NOT EXISTS ${schema} AUTHORIZATION ${role}`,
    );
    await queryRunner.query(`GRANT USAGE ON SCHEMA ${schema} TO ${role}`);
    await queryRunner.query(
      `GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA ${schema} TO ${role}`,
    );
    await queryRunner.query(
      `GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA ${schema} TO ${role}`,
    );
    await queryRunner.query(
      `ALTER DEFAULT PRIVILEGES FOR ROLE ${migrationRole} IN SCHEMA ${schema}
       GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ${role}`,
    );
    await queryRunner.query(
      `ALTER DEFAULT PRIVILEGES FOR ROLE ${migrationRole} IN SCHEMA ${schema}
       GRANT USAGE, SELECT ON SEQUENCES TO ${role}`,
    );
  }

  public down(): Promise<void> {
    // Shared roles and schemas form a persistent baseline across table rollbacks.
    return Promise.resolve();
  }
}
