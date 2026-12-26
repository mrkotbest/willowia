import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { sql } from 'kysely';
import { afterEach, beforeEach, describe, expect, inject, it } from 'vitest';
import { createDatabase, dropDatabase, uniqueDatabaseName } from '../../tools/cluster.ts';
import { connect } from './database.ts';
import { migrate } from './migrate.ts';

async function tableExists(url: string, table: string): Promise<boolean> {
  const database = connect(url);

  try {
    const result = await sql<{ found: boolean }>`select to_regclass(${table}) is not null as found`.execute(database);

    return result.rows[0]?.found === true;
  } finally {
    await database.destroy();
  }
}

describe('migrate', function () {
  let folder: string;
  let name: string;
  let url: string;

  beforeEach(async function () {
    folder = await mkdtemp(join(tmpdir(), 'willowia-migrations-'));
    name = uniqueDatabaseName();
    url = await createDatabase(inject('clusterUrl'), name);
  });

  afterEach(async function () {
    await dropDatabase(inject('clusterUrl'), name);
    await rm(folder, { recursive: true, force: true });
  });

  it('applies the files of a folder in the order of their names', async function () {
    await writeFile(join(folder, '20260102T000000-second.sql'), 'insert into steps values (2);');
    await writeFile(join(folder, '20260101T000000-first.sql'), 'create table steps (step int); insert into steps values (1);');

    const applied: string[] = await migrate(url, folder);

    expect(applied).toEqual(['20260101T000000-first', '20260102T000000-second']);
    expect(await tableExists(url, 'steps')).toBe(true);
  });

  it('applies a file named earlier than one that is already applied', async function () {
    await writeFile(join(folder, '20260103T000000-third.sql'), 'create table third ();');
    await migrate(url, folder);
    await writeFile(join(folder, '20260102T000000-second.sql'), 'create table second ();');

    const applied: string[] = await migrate(url, folder);

    expect(applied).toEqual(['20260102T000000-second']);
    expect(await tableExists(url, 'second')).toBe(true);
  });

  it('applies nothing the second time', async function () {
    await writeFile(join(folder, '20260101T000000-first.sql'), 'create table first ();');
    await migrate(url, folder);

    expect(await migrate(url, folder)).toEqual([]);
  });

  it('refuses a file that is not named by time', async function () {
    await writeFile(join(folder, '001-first.sql'), 'create table first ();');

    await expect(migrate(url, folder)).rejects.toThrow('001-first.sql');
    expect(await tableExists(url, 'first')).toBe(false);
  });

  it('fails with the error of a file that cannot run', async function () {
    await writeFile(join(folder, '20260101T000000-missing.sql'), "select 'no_such_config'::regconfig;");

    await expect(migrate(url, folder)).rejects.toThrow('no_such_config');
  });
});
