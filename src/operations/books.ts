import type { Database } from '../database/database.ts';
import type { Mark } from '../database/tables.ts';
import type { Language } from '../settings/language.ts';
import { sections as english } from '../texts/en/sections.ts';
import { sections as russian } from '../texts/ru/sections.ts';
import { MissingBook } from './missing-book.ts';
import { UnusableName } from './unusable-name.ts';

export const LONGEST_NAME: number = 200;

const SECTIONS: Record<Language, typeof english> = { en: english, ru: russian };
const IDENTIFIER: RegExp = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const GAPS: RegExp = /[\s\p{Cc}]+/gu;

interface Book {
  id: string;
  name: string;
}

interface Section {
  id: string;
  name: string;
  mark: Mark | null;
}

interface OpenBook extends Book {
  sections: Section[];
}

// The site says which language it is shown in; without one the sections are named in the language kept with the account.
export async function addBook(database: Database, author: string, name: string, language?: Language): Promise<Book> {
  const usable: string = requireName(name);

  return database.transaction().execute(async function add(transaction): Promise<Book> {
    const texts = SECTIONS[language ?? await readLanguage(transaction, author)];
    const book = await transaction.insertInto('books').values({ author, name: usable }).returning(['id', 'name']).executeTakeFirstOrThrow();

    await transaction
      .insertInto('sections')
      .values([
        { book: book.id, position: 0, name: texts.characters, mark: 'characters' },
        { book: book.id, position: 1, name: texts.plot, mark: 'plot' },
        { book: book.id, position: 2, name: texts.world, mark: null },
        { book: book.id, position: 3, name: texts.terms, mark: null },
        { book: book.id, position: 4, name: texts.notes, mark: null },
      ])
      .execute();

    return book;
  });
}

export async function listBooks(database: Database, author: string): Promise<Book[]> {
  return database.selectFrom('books').select(['id', 'name']).where('author', '=', author).orderBy('created_at').orderBy('id').execute();
}

export async function readBook(database: Database, author: string, id: string): Promise<OpenBook> {
  const book = await requireBook(database, author, id);
  const sections = await database.selectFrom('sections').select(['id', 'name', 'mark']).where('book', '=', book.id).orderBy('position').execute();

  return { ...book, sections };
}

async function requireBook(database: Database, author: string, id: string): Promise<Book> {
  // The database would answer anything that is not an identifier with an error of its own.
  if (!IDENTIFIER.test(id))
    throw new MissingBook();

  const book = await database.selectFrom('books').select(['id', 'name']).where('id', '=', id).where('author', '=', author).executeTakeFirst();

  if (book === undefined)
    throw new MissingBook();

  return book;
}

// A name is one line, though a pasted one may bring tabs and line breaks along.
function requireName(name: string): string {
  const line: string = name.replace(GAPS, ' ').trim();

  if (line === '' || line.length > LONGEST_NAME)
    throw new UnusableName(LONGEST_NAME);

  return line;
}

async function readLanguage(database: Database, author: string): Promise<Language> {
  const languages = await database.selectFrom('authors').select(['chosen_language', 'browser_language']).where('id', '=', author).executeTakeFirstOrThrow();

  return languages.chosen_language ?? languages.browser_language;
}
