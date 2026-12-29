import type { Transaction } from 'kysely';
import type { OpenBook } from '../books/book.ts';
import { isIdentifier } from '../books/identifier.ts';
import type { Database } from '../database/database.ts';
import type { Tables } from '../database/tables.ts';
import { BOOK_COLUMNS } from './book-columns.ts';
import { MissingBook } from './missing-book.ts';

type Found = Omit<OpenBook, 'sections'>;

export async function requireBook(database: Database, author: string, id: unknown): Promise<Found> {
  return found(await select(database, author, id).executeTakeFirst());
}

// Whatever writes what a book holds, its sections, cards or texts, takes the book first, so that two such writes follow each other
// and none is lost or leaves two things in one place.
export async function lockBook(transaction: Transaction<Tables>, author: string, id: unknown): Promise<Found> {
  return found(await select(transaction, author, id).forUpdate().executeTakeFirst());
}

function select(database: Database, author: string, id: unknown) {
  if (!isIdentifier(id))
    throw new MissingBook();

  return database
    .selectFrom('books')
    .select([...BOOK_COLUMNS, 'section_order as order'])
    .where('id', '=', id)
    .where('author', '=', author);
}

function found(book: Found | undefined): Found {
  if (book === undefined)
    throw new MissingBook();

  return book;
}
