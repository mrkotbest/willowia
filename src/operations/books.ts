import { sql } from 'kysely';
import type { Book, OpenBook } from '../books/book.ts';
import { DRAWINGS, drawingInTurn } from '../books/drawings.ts';
import type { Drawing } from '../books/drawings.ts';
import { sectionsInOrder } from '../books/order.ts';
import type { Database } from '../database/database.ts';
import { LANGUAGES } from '../settings/language.ts';
import type { Language } from '../settings/language.ts';
import { BOOK_COLUMNS } from './book-columns.ts';
import { changeBook } from './change-book.ts';
import { requireName } from './names.ts';
import { requireBook } from './require-book.ts';
import { requireChoice, requireOptionalChoice } from './require-choice.ts';
import { selectSections } from './section-columns.ts';
import { readStartingTexts } from './starting-texts.ts';

interface Options {
  drawing?: Drawing;
  language?: Language;
}

// The site says which language it is shown in; without one the sections are named in the language kept with the account.
// Without a drawing the book gets the next one in the turn of the author's books.
export async function addBook(database: Database, author: string, name: string, { drawing, language }: Options = {}): Promise<Book> {
  const usable: string = requireName(name);
  const chosen: Drawing | undefined = requireOptionalChoice('drawing', DRAWINGS, drawing);
  const spoken: Language | undefined = requireOptionalChoice('language', LANGUAGES, language);

  return database.transaction().execute(async function add(transaction): Promise<Book> {
    const texts = await readStartingTexts(transaction, author, spoken);
    const book = await transaction
      .insertInto('books')
      .values({ author, name: usable, drawing: chosen ?? await readNextDrawing(transaction, author) })
      .returning(BOOK_COLUMNS)
      .executeTakeFirstOrThrow();

    await transaction
      .insertInto('sections')
      .values([
        { book: book.id, position: 0, name: texts.characters, mark: 'characters', icon: 'people', look: 'portraits', headings: texts.headings.characters },
        { book: book.id, position: 1, name: texts.plot, mark: 'plot', icon: 'route', look: 'slips', headings: texts.headings.others },
        { book: book.id, position: 2, name: texts.terms, mark: null, icon: 'dictionary', look: 'slips', headings: texts.headings.others },
        { book: book.id, position: 3, name: texts.notes, mark: null, icon: 'notes', look: 'slips', headings: texts.headings.others },
      ])
      .execute();

    return book;
  });
}

export async function listBooks(database: Database, author: string): Promise<Book[]> {
  return database
    .selectFrom('books')
    .select(BOOK_COLUMNS)
    .where('author', '=', author)
    .where('removed_at', 'is', null)
    .orderBy('changed_at', 'desc')
    .orderBy('id', 'desc')
    .execute();
}

export async function readBook(database: Database, author: string, id: string): Promise<OpenBook> {
  const book = await requireBook(database, author, id);
  const sections = await selectSections(database).where('book', '=', book.id).where('removed_at', 'is', null).orderBy('position').orderBy('id').execute();

  return { ...book, sections: sectionsInOrder(sections, book.order) };
}

export async function renameBook(database: Database, author: string, id: string, name: string): Promise<void> {
  await changeBook(database, author, id, { name: requireName(name) });
}

export async function chooseDrawing(database: Database, author: string, id: string, drawing: Drawing): Promise<void> {
  await changeBook(database, author, id, { drawing: requireChoice('drawing', DRAWINGS, drawing) });
}

// The books in the trash count too, or the next one could get the drawing of the one added last.
async function readNextDrawing(database: Database, author: string): Promise<Drawing> {
  const { books } = await database.selectFrom('books').select(sql<number>`count(*)::int`.as('books')).where('author', '=', author).executeTakeFirstOrThrow();

  return drawingInTurn(books);
}
