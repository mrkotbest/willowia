import { sql } from 'kysely';
import type { Database } from '../src/database/database.ts';

// A time long before any the tests make, so that a change shows as a later one.
const LONG_AGO: Date = new Date(Date.UTC(2026, 0, 1));

// Sets the time a book was last changed far back and gives it, to tell whether an operation touched the book.
export async function ageBook(database: Database, book: string): Promise<Date> {
  await database.updateTable('books').set({ changed_at: LONG_AGO }).where('id', '=', book).execute();

  return LONG_AGO;
}

export async function readChanged(database: Database, book: string): Promise<Date> {
  const { changed_at: changed } = await database.selectFrom('books').select('changed_at').where('id', '=', book).executeTakeFirstOrThrow();

  return changed;
}

// Lets a thing that lies in the trash have been there for so many hours.
export async function ageRemoved(database: Database, table: 'books' | 'sections' | 'cards' | 'texts', id: string, hours: number): Promise<void> {
  const { rows } = await sql`
    update ${sql.table(table)} set removed_at = now() - make_interval(hours => ${hours})
    where id = ${id} and removed_at is not null returning id
  `.execute(database);

  if (rows.length === 0)
    throw new Error(`Nothing with this identifier lies in the trash of the ${table}`);
}

export async function findSection(database: Database, book: string, name: string): Promise<string> {
  const found = await database.selectFrom('sections').select('id').where('book', '=', book).where('name', '=', name).orderBy('position').executeTakeFirst();

  if (found === undefined)
    throw new Error(`There is no section named ${name}`);

  return found.id;
}
