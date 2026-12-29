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

const MIGRATION: string = '20261229T140000-cards-and-texts';

interface Shown {
  name: string;
  card_order: string;
  headings: string[];
}

describe('the migration of cards and texts', function () {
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

  async function addAuthor(browser: string, chosen: string | null = null): Promise<string> {
    const { rows } = await sql<{ id: string }>`insert into authors (account, browser_language, chosen_language) values (${`user_${randomUUID()}`}, ${browser}, ${chosen}) returning id`.execute(database);

    return rows[0]?.id ?? '';
  }

  async function addBook(author: string, name: string): Promise<string> {
    const { rows } = await sql<{ id: string }>`insert into books (author, name) values (${author}, ${name}) returning id`.execute(database);

    return rows[0]?.id ?? '';
  }

  async function addSection(book: string, name: string, position: number, mark: string | null = null): Promise<void> {
    await sql`insert into sections (book, name, position, mark) values (${book}, ${name}, ${position}, ${mark})`.execute(database);
  }

  async function shown(book: string): Promise<Shown[]> {
    const { rows } = await sql<Shown>`select name, card_order, headings from sections where book = ${book} order by position`.execute(database);

    return rows;
  }

  it('gives the sections of an old book the starting headings in the language kept with the account, and the order by hand', async function () {
    const russian: string = await addBook(await addAuthor('ru'), 'Зимняя почта');
    const english: string = await addBook(await addAuthor('ru', 'en'), 'The Glass Harbour');

    for (const book of [russian, english]) {
      await addSection(book, 'Characters', 0, 'characters');
      await addSection(book, 'Plot', 1, 'plot');
      await addSection(book, 'Terms', 2);
    }

    expect(await upgrade()).toEqual([MIGRATION]);
    expect(await shown(russian)).toEqual([
      { name: 'Characters', card_order: 'hand', headings: ['Внешность', 'Характер', 'Цель', 'Тайна'] },
      { name: 'Plot', card_order: 'hand', headings: ['Описание'] },
      { name: 'Terms', card_order: 'hand', headings: ['Описание'] },
    ]);
    expect(await shown(english)).toEqual([
      { name: 'Characters', card_order: 'hand', headings: ['Appearance', 'Personality', 'Goal', 'Secret'] },
      { name: 'Plot', card_order: 'hand', headings: ['Description'] },
      { name: 'Terms', card_order: 'hand', headings: ['Description'] },
    ]);
  });

  it('goes by the mark for the section of characters, whatever the author has called it', async function () {
    const book: string = await addBook(await addAuthor('en'), 'Winter Post');

    await addSection(book, 'People', 0, 'characters');
    await upgrade();

    expect((await shown(book))[0]?.headings).toEqual(['Appearance', 'Personality', 'Goal', 'Secret']);
  });

  it('lets the version before it go on adding sections, which start without headings and by hand', async function () {
    const book: string = await addBook(await addAuthor('en'), 'Winter Post');

    await upgrade();
    await addSection(book, 'Terms', 0);

    expect(await shown(book)).toEqual([{ name: 'Terms', card_order: 'hand', headings: [] }]);
  });

  it('lets a book be shown by the number of its cards, and by no other rule', async function () {
    const book: string = await addBook(await addAuthor('en'), 'Winter Post');

    await upgrade();
    await sql`update books set section_order = 'count' where id = ${book}`.execute(database);

    await expect(sql`update books set section_order = 'fullness' where id = ${book}`.execute(database)).rejects.toThrow('section_order');
    await expect(sql`insert into sections (book, name, position, card_order) values (${book}, 'Terms', 0, 'count')`.execute(database)).rejects.toThrow('card_order');
  });

  it('removes the cards and texts of a section with it, and the texts of a card with it', async function () {
    const book: string = await addBook(await addAuthor('en'), 'Winter Post');

    await addSection(book, 'Terms', 0);
    await upgrade();

    const { rows } = await sql<{ id: string }>`select id from sections where book = ${book}`.execute(database);
    const section: string = rows[0]?.id ?? '';
    const card = await sql<{ id: string }>`insert into cards (section, position) values (${section}, 0) returning id`.execute(database);

    await sql`insert into texts (card, position) values (${card.rows[0]?.id ?? ''}, 0)`.execute(database);
    await sql`delete from sections where id = ${section}`.execute(database);

    expect((await sql<{ texts: number }>`select count(*)::int as texts from texts`.execute(database)).rows[0]?.texts).toBe(0);
  });
});
