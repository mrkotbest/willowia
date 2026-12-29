import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, inject, it } from 'vitest';
import { refusal } from '../../tools/refusal.ts';
import type { Drawing } from '../books/drawings.ts';
import { connect } from '../database/database.ts';
import type { Database } from '../database/database.ts';
import type { Language } from '../settings/language.ts';
import { enterAuthor } from './authors.ts';
import { addBook, chooseDrawing, listBooks, readBook, renameBook } from './books.ts';
import { MissingBook } from './missing-book.ts';
import { Refusal } from './refusal.ts';
import { UnusableName } from './unusable-name.ts';

const DRAWINGS_MESSAGE: string = 'The drawing has to be one of: willow, river, berry, amber, slate, salt, tram, garden';
// What a browser may send in place of a name.
const UNUSABLE_NAMES: unknown[] = ['', '   ', '\0', 'x'.repeat(121), undefined, null, 5, {}];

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

  it('are listed for their author with the one changed last first', async function () {
    const first = await addBook(database, anna, 'The Glass Harbour');
    const second = await addBook(database, anna, 'Winter Post');

    expect(await listBooks(database, anna)).toEqual([
      { id: second.id, name: 'Winter Post', drawing: 'river', changed: expect.any(Date) as Date },
      { id: first.id, name: 'The Glass Harbour', drawing: 'willow', changed: expect.any(Date) as Date },
    ]);

    await renameBook(database, anna, first.id, 'The Glass Harbour II');

    expect((await listBooks(database, anna)).map(function pick({ id }): string {
      return id;
    })).toEqual([first.id, second.id]);

    await chooseDrawing(database, anna, second.id, 'tram');

    expect((await listBooks(database, anna)).map(function pick({ id }): string {
      return id;
    })).toEqual([second.id, first.id]);
  });

  it('are listed by their identifiers, the later one first, when they were changed at the same moment', async function () {
    const first = await addBook(database, anna, 'The Glass Harbour');
    const second = await addBook(database, anna, 'Winter Post');

    await database.updateTable('books').set({ changed_at: new Date(Date.UTC(2026, 0, 1)) }).where('author', '=', anna).execute();

    expect((await listBooks(database, anna)).map(function pick({ id }): string {
      return id;
    })).toEqual([second.id, first.id]);
  });

  it('say when they were changed last', async function () {
    const { id } = await addBook(database, anna, 'The Glass Harbour');
    const long: Date = new Date(Date.UTC(2026, 0, 1));

    await database.updateTable('books').set({ changed_at: long }).where('id', '=', id).execute();
    expect((await readBook(database, anna, id)).changed).toEqual(long);

    await renameBook(database, anna, id, 'Winter Post');

    expect((await readBook(database, anna, id)).changed.getTime()).toBeGreaterThan(long.getTime());
  });

  it.each([
    ['en', ['Characters', 'Plot', 'Terms', 'Notes'], ['Appearance', 'Personality', 'Goal', 'Secret'], ['Description']],
    ['ru', ['Персонажи', 'Сюжет', 'Термины', 'Заметки'], ['Внешность', 'Характер', 'Цель', 'Тайна'], ['Описание']],
  ] as const)('start with four sections named in %s, two of them marked, each with the headings of its cards', async function (language: Language, names: readonly string[], characters: readonly string[], others: readonly string[]) {
    const { id } = await addBook(database, anna, 'The Glass Harbour', { language });
    const book = await readBook(database, anna, id);

    expect(book).toMatchObject({ id, name: 'The Glass Harbour', order: 'hand', changed: expect.any(Date) as Date });
    expect(book.sections).toEqual([
      { id: expect.any(String) as string, name: names[0], mark: 'characters', icon: 'people', look: 'portraits', order: 'hand', headings: characters, cards: 0 },
      { id: expect.any(String) as string, name: names[1], mark: 'plot', icon: 'route', look: 'slips', order: 'hand', headings: others, cards: 0 },
      { id: expect.any(String) as string, name: names[2], mark: null, icon: 'dictionary', look: 'slips', order: 'hand', headings: others, cards: 0 },
      { id: expect.any(String) as string, name: names[3], mark: null, icon: 'notes', look: 'slips', order: 'hand', headings: others, cards: 0 },
    ]);
  });

  it('get the drawings in turn for each author, and start over after the eighth', async function () {
    const boris: string = await enter();
    const drawings: string[] = [];

    for (let number: number = 1; number <= 10; number++) {
      drawings.push((await addBook(database, anna, `Book ${number}`)).drawing);
    }

    expect(drawings).toEqual(['willow', 'river', 'berry', 'amber', 'slate', 'salt', 'tram', 'garden', 'willow', 'river']);
    expect((await addBook(database, boris, 'Winter Post')).drawing).toBe('willow');
  });

  it('take the drawing they are given', async function () {
    const { id, drawing } = await addBook(database, anna, 'The Glass Harbour', { drawing: 'tram' });

    expect(drawing).toBe('tram');
    expect((await readBook(database, anna, id)).drawing).toBe('tram');
  });

  it('are not added with a drawing that is not one of the eight', async function () {
    await expect(addBook(database, anna, 'The Glass Harbour', { drawing: 'castle' as Drawing })).rejects.toThrow(DRAWINGS_MESSAGE);
    await expect(addBook(database, anna, 'The Glass Harbour', { drawing: null as unknown as Drawing })).rejects.toBeInstanceOf(Refusal);
    expect(await listBooks(database, anna)).toEqual([]);
  });

  it('are not added in a language the site does not have', async function () {
    await expect(addBook(database, anna, 'The Glass Harbour', { language: 'de' as Language })).rejects.toThrow('The language has to be one of: ru, en');
    expect(await listBooks(database, anna)).toEqual([]);
  });

  it('are seen by nobody but their author', async function () {
    const boris: string = await enter();

    await addBook(database, anna, 'The Glass Harbour');

    expect(await listBooks(database, boris)).toEqual([]);
  });

  it('answer another author, and whoever gives no identifier, exactly like a book that does not exist', async function () {
    const boris: string = await enter();
    const { id } = await addBook(database, anna, 'The Glass Harbour');
    // What a browser may send in place of an identifier.
    const malformed: string[] = ['not an identifier', '', undefined, null, 5, {}, [id]] as unknown as string[];
    const attempts = [
      function read(author: string, book: string): Promise<unknown> {
        return readBook(database, author, book);
      },
      function rename(author: string, book: string): Promise<unknown> {
        return renameBook(database, author, book, 'Winter Post');
      },
      function draw(author: string, book: string): Promise<unknown> {
        return chooseDrawing(database, author, book, 'tram');
      },
    ];

    for (const attempt of attempts) {
      const foreign = await refusal(attempt(boris, id));

      expect(foreign).toBeInstanceOf(MissingBook);
      expect(foreign).toEqual(await refusal(attempt(boris, randomUUID())));

      for (const book of malformed) {
        expect(await refusal(attempt(anna, book))).toEqual(foreign);
      }
    }

    expect(await readBook(database, anna, id)).toMatchObject({ name: 'The Glass Harbour', drawing: 'willow' });
  });

  it.each(UNUSABLE_NAMES)('are not added with a name that cannot be used', async function (name: unknown) {
    await expect(addBook(database, anna, name as string)).rejects.toBeInstanceOf(UnusableName);
    expect(await listBooks(database, anna)).toEqual([]);
  });

  it('are named on one line, whatever was pasted', async function () {
    expect(await addBook(database, anna, '  Winter\t\r\nPost\0 ')).toMatchObject({ name: 'Winter Post' });
  });

  it('can be given a name of a hundred and twenty characters', async function () {
    expect(await addBook(database, anna, 'x'.repeat(120))).toMatchObject({ name: 'x'.repeat(120) });
  });

  it('are renamed, on one line', async function () {
    const { id } = await addBook(database, anna, 'The Glass Harbour');

    await renameBook(database, anna, id, ' Winter\nPost ');

    expect(await readBook(database, anna, id)).toMatchObject({ name: 'Winter Post' });
  });

  it.each(UNUSABLE_NAMES)('are not renamed to a name that cannot be used', async function (name: unknown) {
    const { id } = await addBook(database, anna, 'The Glass Harbour');

    await expect(renameBook(database, anna, id, name as string)).rejects.toBeInstanceOf(UnusableName);
    expect(await readBook(database, anna, id)).toMatchObject({ name: 'The Glass Harbour' });
  });

  it('are given another drawing', async function () {
    const { id } = await addBook(database, anna, 'The Glass Harbour');

    await chooseDrawing(database, anna, id, 'garden');

    expect(await readBook(database, anna, id)).toMatchObject({ name: 'The Glass Harbour', drawing: 'garden' });
  });

  it.each(['castle', '', undefined, null, 5, {}, ['tram']])('are not given a drawing that is not one of the eight', async function (drawing: unknown) {
    const { id } = await addBook(database, anna, 'The Glass Harbour');

    await expect(chooseDrawing(database, anna, id, drawing as Drawing)).rejects.toThrow(DRAWINGS_MESSAGE);
    expect(await readBook(database, anna, id)).toMatchObject({ drawing: 'willow' });
  });

  it('keep a name longer than a name can be now, and can still be given another drawing', async function () {
    const { id } = await addBook(database, anna, 'The Glass Harbour');

    await database.updateTable('books').set({ name: 'x'.repeat(200) }).where('id', '=', id).execute();
    await chooseDrawing(database, anna, id, 'salt');

    expect(await readBook(database, anna, id)).toMatchObject({ name: 'x'.repeat(200), drawing: 'salt' });
    await expect(renameBook(database, anna, id, 'x'.repeat(200))).rejects.toBeInstanceOf(UnusableName);
  });
});
