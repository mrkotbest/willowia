import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { sql } from 'kysely';
import { afterEach, beforeEach, describe, expect, inject, it } from 'vitest';
import { createDatabase, dropDatabase, uniqueDatabaseName } from '../../tools/cluster.ts';
import { connect } from '../database/database.ts';
import type { Database } from '../database/database.ts';
import { migrate } from '../database/migrate.ts';
import { checkHealth } from './health.ts';

describe('checkHealth', function () {
  let folder: string;
  let name: string;
  let database: Database;

  beforeEach(async function () {
    folder = await mkdtemp(join(tmpdir(), 'willowia-health-'));
    name = uniqueDatabaseName();

    const url: string = await createDatabase(inject('clusterUrl'), name);

    await writeFile(join(folder, '20260102T000000-second.sql'), 'select 2;');
    await writeFile(join(folder, '20260101T000000-first.sql'), 'select 1;');
    await migrate(url, folder);
    database = connect(url);
  });

  afterEach(async function () {
    await database.destroy();
    await dropDatabase(inject('clusterUrl'), name);
    await rm(folder, { recursive: true, force: true });
  });

  it('names the newest migration and finds Russian search', async function () {
    expect(await checkHealth(database)).toEqual({ migration: '20260102T000000-second', russianSearch: true });
  });

  it('reports a database without Russian search', async function () {
    await sql`drop text search configuration russian`.execute(database);

    expect(await checkHealth(database)).toEqual({ migration: '20260102T000000-second', russianSearch: false });
  });

  it('finds Russian search in the database the tests run on', async function () {
    const tests = connect(inject('databaseUrl'));

    try {
      const health = await checkHealth(tests);

      expect(health.russianSearch).toBe(true);
      expect(health.migration).toMatch(/^\d{8}T\d{6}-/);
    } finally {
      await tests.destroy();
    }
  });
});
