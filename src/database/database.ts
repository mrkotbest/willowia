import { attachDatabasePool } from '@vercel/functions';
import { Kysely, PostgresDialect } from 'kysely';
import { Pool } from 'pg';
import { log } from '../log.ts';
import type { Tables } from './tables.ts';

export type Database = Kysely<Tables>;

let shared: Database | undefined;

// Created on the first request, never while the app is being built, when there is no database to reach.
export function getDatabase(): Database {
  if (shared === undefined) {
    const url: string | undefined = process.env.DATABASE_URL;

    if (url === undefined || url === '') {
      throw new Error('DATABASE_URL is not set');
    }

    const pool = createPool(url);

    attachDatabasePool(pool);
    shared = wrap(pool);
  }

  return shared;
}

export function connect(url: string): Database {
  return wrap(createPool(url));
}

function createPool(url: string): Pool {
  const pool = new Pool({ connectionString: url });

  // The database closes idle connections now and then; without a listener that would crash the process.
  pool.on('error', function report(error: Error): void {
    log.error('An idle database connection failed', error);
  });

  return pool;
}

function wrap(pool: Pool): Database {
  return new Kysely<Tables>({ dialect: new PostgresDialect({ pool }) });
}
