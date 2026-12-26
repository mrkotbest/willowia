import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { sql } from 'kysely';
import { Migrator } from 'kysely/migration';
import type { Migration, MigrationProvider } from 'kysely/migration';
import { connect } from './database.ts';

export const MIGRATIONS: string = join(import.meta.dirname, 'migrations');

const FILE: RegExp = /^(\d{8}T\d{6}-[a-z0-9]+(?:-[a-z0-9]+)*)\.sql$/;

export async function migrate(url: string, folder: string): Promise<string[]> {
  const database = connect(url);

  try {
    // Features are built at the same time, so a file named earlier than the last applied one still has to run.
    const migrator = new Migrator({ db: database, provider: createProvider(folder), allowUnorderedMigrations: true });
    const { error, results } = await migrator.migrateToLatest();

    if (error !== undefined) {
      throw error instanceof Error ? error : new Error('A migration failed', { cause: error });
    }

    const applied: string[] = [];

    for (const result of results ?? []) {
      if (result.status === 'Success') {
        applied.push(result.migrationName);
      }
    }

    return applied;
  } finally {
    await database.destroy();
  }
}

function createProvider(folder: string): MigrationProvider {
  return {
    async getMigrations(): Promise<Record<string, Migration>> {
      const migrations: Record<string, Migration> = {};

      for (const file of await readdir(folder)) {
        const name: string | undefined = FILE.exec(file)?.[1];

        if (name === undefined) {
          throw new Error(`The migration file "${file}" is not named YYYYMMDDTHHMMSS-name.sql`);
        }

        const text: string = await readFile(join(folder, file), 'utf8');

        migrations[name] = {
          async up(database): Promise<void> {
            await sql.raw(text).execute(database);
          },
        };
      }

      return migrations;
    },
  };
}
