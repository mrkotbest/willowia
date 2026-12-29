import type { Transaction } from 'kysely';
import type { OpenBook } from '../books/book.ts';
import { isIdentifier } from '../books/identifier.ts';
import type { Database } from '../database/database.ts';
import type { Tables } from '../database/tables.ts';
import { BOOK_COLUMNS } from './book-columns.ts';
import { MissingBook } from './missing-book.ts';

type Found = Omit<OpenBook, 'sections'>;

// A book in the trash answers like one that is not there.
export async function requireBook(database: Database, author: string, id: unknown): Promise<Found> {
  return found(await select(database, author, id).where('removed_at', 'is', null).executeTakeFirst());
}

// Whatever writes what a book holds, its sections, cards or texts, takes the book first, so that two such writes follow each other
// and none is lost or leaves two things in one place.
export async function lockBook(transaction: Transaction<Tables>, author: string, id: unknown): Promise<Found> {
  return found(await select(transaction, author, id).where('removed_at', 'is', null).forUpdate().executeTakeFirst());
}

// The same for one that may lie in the trash, with the time since when it does.
export async function lockAnyBook(transaction: Transaction<Tables>, author: string, id: unknown): Promise<Found & { removed: Date | null }> {
  return found(await select(transaction, author, id).select('removed_at as removed').forUpdate().executeTakeFirst());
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

function found<Book extends Found>(book: Book | undefined): Book {
  if (book === undefined)
    throw new MissingBook();

  return book;
}
