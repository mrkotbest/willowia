import { sql } from 'kysely';
import type { Drawing } from '../books/drawings.ts';
import { isIdentifier } from '../books/identifier.ts';
import type { SectionOrder } from '../books/order.ts';
import type { Database } from '../database/database.ts';
import { MissingBook } from './missing-book.ts';

interface Change {
  name?: string;
  drawing?: Drawing;
  section_order?: SectionOrder;
}

// Whatever changes in a book or in what it holds is dated on the book, in the same transaction.
export async function changeBook(database: Database, author: string, id: unknown, change: Change = {}): Promise<void> {
  if (!isIdentifier(id))
    throw new MissingBook();

  const changed = await database
    .updateTable('books')
    .set({ ...change, changed_at: sql<Date>`now()` })
    .where('id', '=', id)
    .where('author', '=', author)
    .where('removed_at', 'is', null)
    .returning('id')
    .executeTakeFirst();

  if (changed === undefined)
    throw new MissingBook();
}
