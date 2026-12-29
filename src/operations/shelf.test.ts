import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, inject, it } from 'vitest';
import { findSection } from '../../tools/book-tools.ts';
import type { ListedCard } from '../books/card.ts';
import { connect } from '../database/database.ts';
import type { Database } from '../database/database.ts';
import { enterAuthor } from './authors.ts';
import { addBook } from './books.ts';
import { addCard } from './cards.ts';
import { changeCard } from './change-card.ts';
import { changeSection, orderSections } from './sections.ts';
import { listShelf } from './shelf.ts';

describe('the shelf', function () {
  let database: Database;
  let anna: string;

  beforeAll(function () {
    database = connect(inject('databaseUrl'));
  });

  afterAll(async function () {
    await database.destroy();
  });

  beforeEach(async function () {
    const author = await enterAuthor(database, `user_${randomUUID()}`, { browser: 'en' });

    anna = author.id;
  });

  async function create(book: string, section: string, name: string): Promise<void> {
    const card: string = await addCard(database, anna, book, await findSection(database, book, section));

    await changeCard(database, anna, book, card, { name });
  }

  async function firstOf(book: string): Promise<string[]> {
    const shelved = (await listShelf(database, anna)).find(function matches({ id }): boolean {
      return id === book;
    });

    return (shelved?.first ?? []).map(function pick({ name }: ListedCard): string {
      return name;
    });
  }

  it('is empty for an author without books', async function () {
    expect(await listShelf(database, anna)).toEqual([]);
  });

  it('lists the books the one changed last first, each with the number of its cards', async function () {
    const old: string = (await addBook(database, anna, 'Winter Post')).id;
    const recent: string = (await addBook(database, anna, 'The Glass Harbour')).id;

    await create(old, 'Terms', 'Anchor');
    await create(old, 'Notes', 'Fog');

    const shelf = await listShelf(database, anna);

    expect(shelf.map(function pick({ id, cards }): [string, number] {
      return [id, cards];
    })).toEqual([[old, 2], [recent, 0]]);
    expect(shelf[1]).toMatchObject({ name: 'The Glass Harbour', drawing: expect.any(String) as string, changed: expect.any(Date) as Date, first: [] });
  });

  it('shows the first four cards: sections as the book orders them, then cards as each section orders them', async function () {
    const book: string = (await addBook(database, anna, 'The Glass Harbour')).id;

    for (const name of ['Mark', 'Anna', 'Olga']) {
      await create(book, 'Characters', name);
    }

    await create(book, 'Plot', 'The fire');
    await create(book, 'Terms', 'Anchor');
    await create(book, 'Terms', 'Berth');

    expect(await firstOf(book)).toEqual(['Mark', 'Anna', 'Olga', 'The fire']);

    await changeSection(database, anna, book, await findSection(database, book, 'Characters'), { order: 'name' });

    expect(await firstOf(book)).toEqual(['Anna', 'Mark', 'Olga', 'The fire']);

    await changeSection(database, anna, book, await findSection(database, book, 'Characters'), { order: 'backwards' });
    await orderSections(database, anna, book, 'backwards');

    expect(await firstOf(book)).toEqual(['Anchor', 'Berth', 'The fire', 'Olga']);

    await orderSections(database, anna, book, 'count');

    expect(await firstOf(book)).toEqual(['Olga', 'Mark', 'Anna', 'Anchor']);
    expect((await listShelf(database, anna))[0]).toMatchObject({ cards: 6 });
  });

  it('shows what there is when there are fewer than four, and only the cards of this book', async function () {
    const book: string = (await addBook(database, anna, 'The Glass Harbour')).id;
    const other: string = (await addBook(database, anna, 'Winter Post')).id;

    await create(book, 'Terms', 'Anchor');
    await create(other, 'Terms', 'Fog');

    expect(await firstOf(book)).toEqual(['Anchor']);
    expect(await firstOf(other)).toEqual(['Fog']);
  });

  it('shows the summary of a card too, and leaves the books of other authors out', async function () {
    const boris = await enterAuthor(database, `user_${randomUUID()}`, { browser: 'en' });
    const book: string = (await addBook(database, anna, 'The Glass Harbour')).id;
    const foreign: string = (await addBook(database, boris.id, 'Winter Post')).id;
    const card: string = await addCard(database, anna, book, await findSection(database, book, 'Terms'));

    await changeCard(database, anna, book, card, { name: 'Anchor', summary: 'Holds a ship' });

    expect((await listShelf(database, anna))[0]?.first).toEqual([{ id: card, name: 'Anchor', summary: 'Holds a ship' }]);
    expect((await listShelf(database, boris.id)).map(function pick({ id }): string {
      return id;
    })).toEqual([foreign]);
  });
});
