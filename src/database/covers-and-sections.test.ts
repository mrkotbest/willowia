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

const MIGRATION: string = '20261228T200000-covers-and-sections';

interface Named {
  name: string;
}

interface Drawn extends Named {
  drawing: string;
  section_order: string;
  created_at: Date;
  changed_at: Date;
}

interface Shown extends Named {
  mark: string | null;
  icon: string;
  look: string;
}

describe('the migration of covers and sections', function () {
  let scratch: Scratch;
  let database: Database;

  beforeEach(async function () {
    scratch = await createScratch(inject('clusterUrl'));

    for (const file of await readdir(MIGRATIONS)) {
      if (file < `${MIGRATION}.sql`)
        await copyFile(join(MIGRATIONS, file), join(scratch.folder, file));
    }

    await migrate(scratch.url, scratch.folder);
    database = connect(scratch.url);
  });

  afterEach(async function () {
    await database.destroy();
    await scratch.remove();
  });

  async function upgrade(): Promise<string[]> {
    await copyFile(join(MIGRATIONS, `${MIGRATION}.sql`), join(scratch.folder, `${MIGRATION}.sql`));

    return migrate(scratch.url, scratch.folder);
  }

  async function addAuthor(): Promise<string> {
    const { rows } = await sql<{ id: string }>`insert into authors (account, browser_language) values (${`user_${randomUUID()}`}, 'en') returning id`.execute(database);

    return rows[0]?.id ?? '';
  }

  async function addBook(author: string, name: string, day: number): Promise<string> {
    const created: Date = new Date(Date.UTC(2026, 0, day));
    const { rows } = await sql<{ id: string }>`insert into books (author, name, created_at) values (${author}, ${name}, ${created}) returning id`.execute(database);

    return rows[0]?.id ?? '';
  }

  async function addSection(book: string, name: string, position: number, mark: string | null = null): Promise<void> {
    await sql`insert into sections (book, name, position, mark) values (${book}, ${name}, ${position}, ${mark})`.execute(database);
  }

  async function drawn(author: string): Promise<Drawn[]> {
    const { rows } = await sql<Drawn>`select name, drawing, section_order, created_at, changed_at from books where author = ${author} order by created_at`.execute(database);

    return rows;
  }

  async function shown(book: string): Promise<Shown[]> {
    const { rows } = await sql<Shown>`select name, mark, icon, look from sections where book = ${book} order by position`.execute(database);

    return rows;
  }

  it('gives the books of each author a drawing in turn, the oldest first, and starts over after the eighth', async function () {
    const anna: string = await addAuthor();
    const boris: string = await addAuthor();

    for (let day: number = 1; day <= 10; day++) {
      await addBook(anna, `Book ${day}`, day);
    }

    await addBook(boris, 'Winter Post', 5);
    await addBook(boris, 'The Glass Harbour', 3);

    expect(await upgrade()).toEqual([MIGRATION]);
    expect((await drawn(anna)).map(function pick({ drawing }: Drawn): string {
      return drawing;
    })).toEqual(['willow', 'river', 'berry', 'amber', 'slate', 'salt', 'tram', 'garden', 'willow', 'river']);
    expect(await drawn(boris)).toMatchObject([
      { name: 'The Glass Harbour', drawing: 'willow' },
      { name: 'Winter Post', drawing: 'river' },
    ]);
  });

  it('dates the last change of an old book by its creation, and leaves its sections ordered by hand', async function () {
    const anna: string = await addAuthor();

    await addBook(anna, 'The Glass Harbour', 4);
    await upgrade();

    const [book] = await drawn(anna);

    expect(book?.changed_at).toEqual(book?.created_at);
    expect(book?.section_order).toBe('hand');
  });

  it('marks the sections of an old book by what they are, and keeps the rest as they were', async function () {
    const anna: string = await addAuthor();
    const book: string = await addBook(anna, 'The Glass Harbour', 1);

    await addSection(book, 'Characters', 0, 'characters');
    await addSection(book, 'Plot', 1, 'plot');
    await addSection(book, 'World', 2);
    await addSection(book, 'Terms', 3);
    await addSection(book, 'Notes', 4);
    await upgrade();

    expect(await shown(book)).toEqual([
      { name: 'Characters', mark: 'characters', icon: 'people', look: 'portraits' },
      { name: 'Plot', mark: 'plot', icon: 'route', look: 'slips' },
      { name: 'World', mark: null, icon: 'shapes', look: 'slips' },
      { name: 'Terms', mark: null, icon: 'dictionary', look: 'slips' },
      { name: 'Notes', mark: null, icon: 'notes', look: 'slips' },
    ]);
  });

  it('goes by the mark when a marked section was renamed, and by the name only for the others', async function () {
    const anna: string = await addAuthor();
    const book: string = await addBook(anna, 'Winter Post', 1);

    await addSection(book, 'Заметки', 0, 'characters');
    await addSection(book, 'Термины', 1);
    await addSection(book, 'Заметки', 2);
    await addSection(book, 'Places', 3);
    await upgrade();

    expect(await shown(book)).toEqual([
      { name: 'Заметки', mark: 'characters', icon: 'people', look: 'portraits' },
      { name: 'Термины', mark: null, icon: 'dictionary', look: 'slips' },
      { name: 'Заметки', mark: null, icon: 'notes', look: 'slips' },
      { name: 'Places', mark: null, icon: 'shapes', look: 'slips' },
    ]);
  });

  it('keeps a name that is longer than a name can be now', async function () {
    const anna: string = await addAuthor();
    const long: string = 'x'.repeat(200);
    const book: string = await addBook(anna, long, 1);

    await addSection(book, long, 0);
    await upgrade();

    expect((await drawn(anna))[0]?.name).toBe(long);
    expect((await shown(book))[0]?.name).toBe(long);
  });

  it('lets the version before it go on adding books', async function () {
    const anna: string = await addAuthor();

    await upgrade();
    await addSection(await addBook(anna, 'Winter Post', 1), 'Characters', 0, 'characters');

    expect(await drawn(anna)).toMatchObject([{ name: 'Winter Post', drawing: 'willow', section_order: 'hand' }]);
  });

  it('leaves no book without a drawing, and no way to take one away', async function () {
    const anna: string = await addAuthor();

    await upgrade();

    await expect(sql`insert into books (author, name, drawing) values (${anna}, 'Winter Post', null)`.execute(database)).rejects.toThrow('drawing');
    await expect(sql`insert into books (author, name, drawing) values (${anna}, 'Winter Post', 'castle')`.execute(database)).rejects.toThrow('drawing');
  });
});
