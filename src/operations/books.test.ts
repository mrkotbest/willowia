import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, inject, it } from 'vitest';
import { connect } from '../database/database.ts';
import type { Database } from '../database/database.ts';
import type { Language } from '../settings/language.ts';
import { enterAuthor } from './authors.ts';
import { MissingBook } from './missing-book.ts';
import { UnusableName } from './unusable-name.ts';
import { addBook, listBooks, readBook } from './books.ts';

describe('books', function () {
  let database: Database;
  let anna: string;

  beforeAll(function () {
    database = connect(inject('databaseUrl'));
  });

  afterAll(async function () {
    await database.destroy();
  });

  beforeEach(async function () {
    anna = await enter();
  });

  async function enter(): Promise<string> {
    const author = await enterAuthor(database, `user_${randomUUID()}`, { browser: 'en' });

    return author.id;
  }

  it('are listed for their author in the order they were added', async function () {
    const first = await addBook(database, anna, 'The Glass Harbour');
    const second = await addBook(database, anna, 'Winter Post');

    expect(await listBooks(database, anna)).toEqual([
      { id: first.id, name: 'The Glass Harbour' },
      { id: second.id, name: 'Winter Post' },
    ]);
  });

  it.each([
    ['en', ['Characters', 'Plot', 'World', 'Terms', 'Notes']],
    ['ru', ['Персонажи', 'Сюжет', 'Мир', 'Термины', 'Заметки']],
  ] as const)('start with five sections named in %s, two of them marked', async function (language: Language, names) {
    const { id } = await addBook(database, anna, 'The Glass Harbour', language);
    const book = await readBook(database, anna, id);

    expect(book.name).toBe('The Glass Harbour');
    expect(book.sections).toEqual([
      { id: expect.any(String) as string, name: names[0], mark: 'characters' },
      { id: expect.any(String) as string, name: names[1], mark: 'plot' },
      { id: expect.any(String) as string, name: names[2], mark: null },
      { id: expect.any(String) as string, name: names[3], mark: null },
      { id: expect.any(String) as string, name: names[4], mark: null },
    ]);
  });

  it('keep the marks of Characters and Plot when these are renamed', async function () {
    const { id } = await addBook(database, anna, 'The Glass Harbour');

    await database.updateTable('sections').set({ name: 'People' }).where('book', '=', id).where('mark', '=', 'characters').execute();
    await database.updateTable('sections').set({ name: 'Story' }).where('book', '=', id).where('mark', '=', 'plot').execute();

    const { sections } = await readBook(database, anna, id);

    expect(sections[0]).toMatchObject({ name: 'People', mark: 'characters' });
    expect(sections[1]).toMatchObject({ name: 'Story', mark: 'plot' });
  });

  it('are seen by nobody but their author', async function () {
    const boris: string = await enter();

    await addBook(database, anna, 'The Glass Harbour');

    expect(await listBooks(database, boris)).toEqual([]);
  });

  it('answer another author exactly like a book that does not exist', async function () {
    const boris: string = await enter();
    const { id } = await addBook(database, anna, 'The Glass Harbour');
    const missing: string = randomUUID();

    const foreign = await refusal(readBook(database, boris, id));

    expect(foreign).toBeInstanceOf(MissingBook);
    expect(foreign).toEqual(await refusal(readBook(database, boris, missing)));
    expect(foreign).toEqual(await refusal(readBook(database, boris, 'not an identifier')));
  });

  it.each(['', '   ', 'x'.repeat(201), 'a\0b'])('are not added with a name that cannot be used', async function (name: string) {
    await expect(addBook(database, anna, name)).rejects.toBeInstanceOf(UnusableName);
    expect(await listBooks(database, anna)).toEqual([]);
  });

  it('are named without the spaces around what was typed', async function () {
    expect(await addBook(database, anna, '  Winter Post ')).toMatchObject({ name: 'Winter Post' });
  });
});

async function refusal(answer: Promise<unknown>): Promise<unknown> {
  return answer.then(
    function succeed(): never {
      throw new Error('Nothing was refused');
    },
    function keep(error: unknown): unknown {
      return error;
    },
  );
}
