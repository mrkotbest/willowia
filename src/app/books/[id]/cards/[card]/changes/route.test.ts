import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, inject, it, vi } from 'vitest';
import { connect } from '../../../../../../database/database.ts';
import type { Database } from '../../../../../../database/database.ts';
import { enterAuthor } from '../../../../../../operations/authors.ts';
import { addBook, readBook } from '../../../../../../operations/books.ts';
import { addCard, readCard } from '../../../../../../operations/cards.ts';
import { POST } from './route.ts';

const signedIn = vi.hoisted(function make(): { author: string | undefined; database: unknown } {
  return { author: undefined, database: undefined };
});

vi.mock('../../../../../../sign-in/author.ts', function mock() {
  return {
    readAuthor: function readAuthor(): Promise<string | undefined> {
      return Promise.resolve(signedIn.author);
    },
  };
});

vi.mock('../../../../../../database/database.ts', async function mock(original) {
  return {
    ...await original<object>(),
    getDatabase: function getDatabase(): unknown {
      return signedIn.database;
    },
  };
});

describe('the address of the changes of a card', function () {
  let database: Database;
  let book: string;
  let card: string;
  let text: string;

  beforeAll(function () {
    database = connect(inject('databaseUrl'));
    signedIn.database = database;
  });

  afterAll(async function () {
    await database.destroy();
  });

  beforeEach(async function () {
    const author = await enterAuthor(database, `user_${randomUUID()}`, { browser: 'en' });

    signedIn.author = author.id;
    book = (await addBook(database, author.id, 'The Glass Harbour')).id;

    const [characters] = (await readBook(database, author.id, book)).sections;

    card = await addCard(database, author.id, book, characters?.id as string);
    text = (await readCard(database, author.id, book, card)).texts[0]?.id as string;
  });

  function send(body: string, headers: Record<string, string> = {}, id: string = book, target: string = card): Promise<Response> {
    const request = new Request(`https://willowia.test/books/${id}/cards/${target}/changes`, { method: 'POST', body, headers: { Host: 'willowia.test', ...headers } });

    return POST(request, { params: Promise.resolve({ id, card: target }) });
  }

  it('gives the revision of the card after a change, and keeps nothing', async function () {
    const answer = await send(JSON.stringify({ name: 'Anna', texts: [{ id: text, body: 'Tall' }] }), { Origin: 'https://willowia.test' });

    expect(answer.status).toBe(200);
    expect(answer.headers.get('Cache-Control')).toBe('no-store');
    expect(await answer.json()).toEqual({ revision: 2 });
    expect(await readCard(database, signedIn.author as string, book, card)).toMatchObject({ name: 'Anna', revision: 2 });
  });

  it('refuses a request from another site before anything else', async function () {
    signedIn.author = undefined;

    for (const origin of ['https://evil.test', 'null', 'not an address']) {
      expect((await send('{}', { Origin: origin })).status).toBe(403);
    }
  });

  it('answers 401 when nobody is signed in', async function () {
    signedIn.author = undefined;

    expect((await send('{}')).status).toBe(401);
  });

  it('answers 400 to a body that is not JSON', async function () {
    expect((await send('{ name')).status).toBe(400);
    expect((await send('')).status).toBe(400);
  });

  it('answers 409 to words made for others, 404 to what is not there and 422 to what cannot be kept, each with its message', async function () {
    const stale = await send(JSON.stringify({ texts: [{ id: text, body: { over: [9], from: 0, rest: 0, words: 'x' } }] }));
    const missing = await send('{}', {}, book, randomUUID());
    const foreignBook = await send('{}', {}, randomUUID());
    const foreignText = await send(JSON.stringify({ texts: [{ id: randomUUID(), body: 'x' }] }));
    const unusable = await send(JSON.stringify({ name: 'x'.repeat(121) }));
    const nonsense = await send('null');

    expect([stale.status, missing.status, foreignBook.status, foreignText.status, unusable.status, nonsense.status]).toEqual([409, 404, 404, 404, 422, 422]);
    expect(await stale.json()).toEqual({ error: expect.stringContaining('Read the card again') as string, texts: [text] });
    expect(await missing.json()).toEqual({ error: 'There is no such card in this book' });
    expect(unusable.headers.get('Cache-Control')).toBe('no-store');
    expect(await unusable.json()).toEqual({ error: expect.stringContaining('name') as string });
  });
});
