import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { sql } from 'kysely';
import { afterEach, beforeEach, describe, expect, inject, it } from 'vitest';
import { createScratch } from '../../tools/scratch.ts';
import type { Scratch } from '../../tools/scratch.ts';
import { connect } from '../database/database.ts';
import type { Database } from '../database/database.ts';
import { migrate } from '../database/migrate.ts';
import { checkHealth } from './health.ts';

describe('checkHealth', function () {
  let scratch: Scratch;
  let database: Database;

  beforeEach(async function () {
    scratch = await createScratch(inject('clusterUrl'));
    await writeFile(join(scratch.folder, '20260102T000000-second.sql'), 'select 2;');
    await writeFile(join(scratch.folder, '20260101T000000-first.sql'), 'select 1;');
    await migrate(scratch.url, scratch.folder);
    database = connect(scratch.url);
  });

  afterEach(async function () {
    await database.destroy();
    await scratch.remove();
  });

  it('names the last applied migration and finds Russian search', async function () {
    expect(await checkHealth(database)).toEqual({ migration: '20260102T000000-second', russianSearch: true });
  });

  it('names a migration that was merged late, once it is applied', async function () {
    await writeFile(join(scratch.folder, '20260101T120000-late.sql'), 'select 3;');
    await migrate(scratch.url, scratch.folder);

    expect(await checkHealth(database)).toEqual({ migration: '20260101T120000-late', russianSearch: true });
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
