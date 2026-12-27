import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, inject, it } from 'vitest';
import { connect } from '../database/database.ts';
import type { Database } from '../database/database.ts';
import { enterAuthor, keepLanguage } from './authors.ts';
import { addBook, readBook } from './books.ts';

describe('an author', function () {
  let database: Database;
  let account: string;

  beforeAll(function () {
    database = connect(inject('databaseUrl'));
  });

  afterAll(async function () {
    await database.destroy();
  });

  beforeEach(function () {
    account = `user_${randomUUID()}`;
  });

  // An assistant has no interface language to give, so the first section shows the one kept with the account.
  async function firstSection(author: string): Promise<string | undefined> {
    const { id } = await addBook(database, author, 'Winter Post');
    const book = await readBook(database, author, id);

    return book.sections[0]?.name;
  }

  it('is the same one each time the account signs in, also twice at once', async function () {
    const [first, second] = await Promise.all([
      enterAuthor(database, account, { browser: 'en' }),
      enterAuthor(database, account, { browser: 'en' }),
    ]);
    const third = await enterAuthor(database, account, { browser: 'ru' });

    expect(second.id).toBe(first.id);
    expect(third.id).toBe(first.id);
  });

  it('who chose no language gets the one of the browser last signed in with', async function () {
    const { id } = await enterAuthor(database, account, { browser: 'en' });

    expect(await firstSection(id)).toBe('Characters');

    await enterAuthor(database, account, { browser: 'ru' });

    expect(await firstSection(id)).toBe('Персонажи');
  });

  it('keeps a chosen language in every browser', async function () {
    const { id } = await enterAuthor(database, account, { browser: 'en' });

    await keepLanguage(database, id, { chosen: 'ru', browser: 'en' });

    expect(await enterAuthor(database, account, { browser: 'en' })).toEqual({ id, chosenLanguage: 'ru' });
    expect(await firstSection(id)).toBe('Персонажи');
  });

  it('brings along a language chosen before the first sign-in, never later', async function () {
    const { id, chosenLanguage } = await enterAuthor(database, account, { chosen: 'ru', browser: 'en' });

    expect(chosenLanguage).toBe('ru');
    expect(await enterAuthor(database, account, { chosen: 'en', browser: 'en' })).toEqual({ id, chosenLanguage: 'ru' });
  });

  it('can give the choice of language back to the browser', async function () {
    const { id } = await enterAuthor(database, account, { chosen: 'ru', browser: 'en' });

    await keepLanguage(database, id, { browser: 'en' });

    // An older browser still remembers the choice that was given back.
    expect(await enterAuthor(database, account, { chosen: 'ru', browser: 'en' })).toEqual({ id, chosenLanguage: undefined });
    expect(await firstSection(id)).toBe('Characters');
  });
});
