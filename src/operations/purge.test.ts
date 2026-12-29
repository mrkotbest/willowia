import { randomUUID } from 'node:crypto';
import { sql } from 'kysely';
import { afterAll, beforeAll, beforeEach, describe, expect, inject, it } from 'vitest';
import { ageRemoved, findSection } from '../../tools/book-tools.ts';
import { refusal } from '../../tools/refusal.ts';
import { connect } from '../database/database.ts';
import type { Database } from '../database/database.ts';
import { enterAuthor } from './authors.ts';
import { addBook } from './books.ts';
import { addCard, listCards, readCard } from './cards.ts';
import { changeCard } from './change-card.ts';
import { MissingBook } from './missing-book.ts';
import { MissingCard } from './missing-card.ts';
import { MissingSection } from './missing-section.ts';
import { MissingText } from './missing-text.ts';
import { PURGED, purgeTrash } from './purge.ts';
import { listTrash, listTrashedBooks, removeBook, removeCard, removeSection, restoreBook, restoreCard, restoreSection } from './trash.ts';

// Thirty days, and an hour less.
const OVER: number = 30 * 24;
const NOT_YET: number = OVER - 1;

describe('what lies in the trash', function () {
  let database: Database;
  let anna: string;
  let book: string;
  let terms: string;

  beforeAll(function () {
    database = connect(inject('databaseUrl'));
  });

  afterAll(async function () {
    await database.destroy();
  });

  beforeEach(async function () {
    const author = await enterAuthor(database, `user_${randomUUID()}`, { browser: 'en' });

    anna = author.id;
    book = (await addBook(database, anna, 'The Glass Harbour')).id;
    terms = await findSection(database, book, 'Terms');
  });

  it('is gone for good after thirty days, and can be taken back until then', async function () {
    const old: string = await addCard(database, anna, book, terms);
    const recent: string = await addCard(database, anna, book, terms);

    await removeCard(database, anna, book, old);
    await removeCard(database, anna, book, recent);
    await ageRemoved(database, 'cards', old, OVER);
    await ageRemoved(database, 'cards', recent, NOT_YET);
    await purgeTrash(database);

    expect(await listTrash(database, anna, book)).toMatchObject([{ id: recent }]);
    expect(await refusal(restoreCard(database, anna, book, old))).toBeInstanceOf(MissingCard);

    await restoreCard(database, anna, book, recent);

    expect(await listCards(database, anna, book, terms)).toMatchObject([{ id: recent }]);
  });

  it('takes a section with all its cards, and leaves the rest of the book', async function () {
    const inside: string = await addCard(database, anna, book, terms);
    const notes: string = await findSection(database, book, 'Notes');
    const outside: string = await addCard(database, anna, book, notes);

    await removeSection(database, anna, book, terms);
    await ageRemoved(database, 'sections', terms, OVER);
    await purgeTrash(database);

    expect(await refusal(restoreSection(database, anna, book, terms))).toBeInstanceOf(MissingSection);
    expect(await refusal(restoreCard(database, anna, book, inside))).toBeInstanceOf(MissingCard);
    expect(await listCards(database, anna, book, notes)).toMatchObject([{ id: outside }]);
  });

  it('takes a book with all it holds', async function () {
    await addCard(database, anna, book, terms);
    await removeBook(database, anna, book);
    await ageRemoved(database, 'books', book, OVER);
    await purgeTrash(database);

    expect(await listTrashedBooks(database, anna)).toEqual([]);
    expect(await refusal(restoreBook(database, anna, book))).toBeInstanceOf(MissingBook);
  });

  it('is joined by the texts that were taken off a card, which go by themselves after the same time', async function () {
    const card: string = await addCard(database, anna, book, await findSection(database, book, 'Characters'));
    const { texts } = await readCard(database, anna, book, card);
    const [appearance = '', personality = '', goal = ''] = texts.map(function pick({ id }): string {
      return id;
    });

    async function put(text: string, removed: boolean): Promise<void> {
      await changeCard(database, anna, book, card, { texts: [{ id: text, removed }] });
    }

    await put(appearance, true);
    await put(personality, true);
    await ageRemoved(database, 'texts', appearance, OVER);
    await ageRemoved(database, 'texts', personality, NOT_YET);
    await purgeTrash(database);

    expect(await refusal(put(appearance, false))).toBeInstanceOf(MissingText);

    await put(personality, false);

    expect((await readCard(database, anna, book, card)).texts).toMatchObject([{ id: personality }, { id: goal }, { name: 'Secret' }]);
  });

  // Whoever lets another kind of thing be deleted adds its table to the list, or it would stay for ever.
  it('is purged from every table that can hold it', async function () {
    const { rows } = await sql<{ name: string }>`
      select table_name as name from information_schema.columns
      where table_schema = 'public' and column_name = 'removed_at'
    `.execute(database);
    const tables: string[] = rows.map(function pick({ name }): string {
      return name;
    });

    expect([...PURGED].sort()).toEqual(tables.sort());
  });
});
