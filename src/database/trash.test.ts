import { randomUUID } from 'node:crypto';
import { copyFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { sql } from 'kysely';
import { afterEach, beforeEach, describe, expect, inject, it } from 'vitest';
import { createScratch } from '../../tools/scratch.ts';
import type { Scratch } from '../../tools/scratch.ts';
import { connect } from './database.ts';
import type { Database } from './database.ts';
import { MIGRATIONS, migrate } from './migrate.ts';

const MIGRATION: string = '20261229T180000-trash';

describe('the migration of the trash', function () {
  let scratch: Scratch;
  let database: Database;
  let book: string;

  beforeEach(async function () {
    scratch = await createScratch(inject('clusterUrl'));

    for (const file of await readdir(MIGRATIONS)) {
      if (file < `${MIGRATION}.sql`)
        await copyFile(join(MIGRATIONS, file), join(scratch.folder, file));
    }

    await migrate(scratch.url, scratch.folder);
    database = connect(scratch.url);

    const author = await sql<{ id: string }>`insert into authors (account, browser_language) values (${`user_${randomUUID()}`}, 'en') returning id`.execute(database);
    const added = await sql<{ id: string }>`insert into books (author, name) values (${author.rows[0]?.id}, 'Winter Post') returning id`.execute(database);

    book = added.rows[0]?.id ?? '';
    await addSections();
  });

  afterEach(async function () {
    await database.destroy();
    await scratch.remove();
  });

  async function addSections(): Promise<void> {
    await sql`insert into sections (book, name, position, mark) values (${book}, 'Story', 0, 'plot'), (${book}, 'Terms', 1, null)`.execute(database);
    await sql`insert into cards (section, position) select id, 0 from sections where book = ${book}`.execute(database);
  }

  async function upgrade(): Promise<string[]> {
    await copyFile(join(MIGRATIONS, `${MIGRATION}.sql`), join(scratch.folder, `${MIGRATION}.sql`));

    return migrate(scratch.url, scratch.folder);
  }

  it('puts nothing of what exists into the trash', async function () {
    expect(await upgrade()).toEqual([MIGRATION]);

    const { rows } = await sql<{ removed: number }>`
      select (select count(removed_at) from books) + (select count(removed_at) from sections) + (select count(removed_at) from cards) as removed
    `.execute(database);

    expect(Number(rows[0]?.removed)).toBe(0);
  });

  it('never lets the plot into the trash, whatever writes to the database', async function () {
    await upgrade();
    await sql`update sections set removed_at = now() where name = 'Terms'`.execute(database);

    await expect(sql`update sections set removed_at = now() where name = 'Story'`.execute(database)).rejects.toThrow('sections_plot_stays');
  });
});
