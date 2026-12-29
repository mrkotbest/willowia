import { sql } from 'kysely';
import type { Transaction } from 'kysely';
import type { Trashed, TrashedBook } from '../books/trash.ts';
import type { Database } from '../database/database.ts';
import type { Tables } from '../database/tables.ts';
import { requireAnyCard } from './cards.ts';
import { changeBook } from './change-book.ts';
import { MissingCard } from './missing-card.ts';
import { MissingSection } from './missing-section.ts';
import { PlotStays } from './plot-stays.ts';
import { lockAnyBook, lockBook, requireBook } from './require-book.ts';
import { CARD_COUNT } from './section-columns.ts';
import { requireAnySection } from './sections.ts';

interface Restored {
  // The name of the section that came back together with its card.
  section?: string;
}

const NOW = sql<Date>`now()`;

// What was deleted from a book, the last first.
export async function listTrash(database: Database, author: string, book: string): Promise<Trashed[]> {
  const { id } = await requireBook(database, author, book);
  const sections = await database
    .selectFrom('sections')
    .select([sql<'section'>`'section'`.as('kind'), 'id', 'name', 'icon', sql<Date>`removed_at`.as('removed'), CARD_COUNT])
    .where('book', '=', id)
    .where('removed_at', 'is not', null)
    .orderBy('position')
    .execute();
  const cards = await database
    .selectFrom('cards')
    .innerJoin('sections', 'sections.id', 'cards.section')
    .select([sql<'card'>`'card'`.as('kind'), 'cards.id', 'cards.name', 'sections.name as section', sql<Date>`cards.removed_at`.as('removed')])
    .where('sections.book', '=', id)
    .where('cards.removed_at', 'is not', null)
    .orderBy('cards.position')
    .orderBy('cards.id')
    .execute();

  return [...sections, ...cards].toSorted(function compare(one, other): number {
    return other.removed.getTime() - one.removed.getTime();
  });
}

export async function listTrashedBooks(database: Database, author: string): Promise<TrashedBook[]> {
  return database
    .selectFrom('books')
    .select([sql<'book'>`'book'`.as('kind'), 'id', 'name', sql<Date>`removed_at`.as('removed')])
    .where('author', '=', author)
    .where('removed_at', 'is not', null)
    .orderBy('removed_at', 'desc')
    .orderBy('id', 'desc')
    .execute();
}

// What lies in the trash already stays there as it is: whoever deletes it again had no answer, or an old page.
// The book keeps the time of its last change, so that it comes back to its place on the shelf.
export async function removeBook(database: Database, author: string, book: string): Promise<void> {
  await database.transaction().execute(async function remove(transaction): Promise<void> {
    const { id } = await lockAnyBook(transaction, author, book);

    await transaction.updateTable('books').set({ removed_at: NOW }).where('id', '=', id).where('removed_at', 'is', null).execute();
  });
}

export async function removeCard(database: Database, author: string, book: string, card: string): Promise<void> {
  await database.transaction().execute(async function remove(transaction): Promise<void> {
    const { id } = await lockBook(transaction, author, book);
    const found = await requireAnyCard(transaction, id, card);

    if (found.removed !== null || found.sectionRemoved !== null)
      return;

    await transaction.updateTable('cards').set({ removed_at: NOW }).where('id', '=', found.id).execute();
    await changeBook(transaction, author, id);
  });
}

// The cards go along without a mark of their own, so those that were deleted before stay apart from them.
export async function removeSection(database: Database, author: string, book: string, section: string): Promise<void> {
  await database.transaction().execute(async function remove(transaction): Promise<void> {
    const { id } = await lockBook(transaction, author, book);
    const found = await requireAnySection(transaction, id, section);

    if (found.mark === 'plot')
      throw new PlotStays();

    if (found.removed !== null)
      return;

    await transaction.updateTable('sections').set({ removed_at: NOW }).where('id', '=', found.id).execute();
    await changeBook(transaction, author, id);
  });
}

// A card needs its section, so one that lies in the trash comes back too. What is not in the trash stays as it is.
// The purge does not wait for the book, and may take a thing away even while it is being given back.
export async function restoreCard(database: Database, author: string, book: string, card: string): Promise<Restored> {
  return database.transaction().execute(async function restore(transaction): Promise<Restored> {
    const { id } = await lockBook(transaction, author, book);
    const found = await requireAnyCard(transaction, id, card);

    if (found.removed === null && found.sectionRemoved === null)
      return {};

    const restored = found.sectionRemoved === null ? {} : { section: await restoreAround(transaction, found.id, found.section, found.sectionRemoved) };
    const back = await transaction.updateTable('cards').set({ removed_at: null }).where('id', '=', found.id).returning('id').executeTakeFirst();

    if (back === undefined)
      throw new MissingCard();

    await changeBook(transaction, author, id);

    return restored;
  });
}

export async function restoreBook(database: Database, author: string, book: string): Promise<void> {
  await database.transaction().execute(async function restore(transaction): Promise<void> {
    const { id } = await lockAnyBook(transaction, author, book);

    await transaction.updateTable('books').set({ removed_at: null }).where('id', '=', id).execute();
  });
}

export async function restoreSection(database: Database, author: string, book: string, section: string): Promise<void> {
  await database.transaction().execute(async function restore(transaction): Promise<void> {
    const { id } = await lockBook(transaction, author, book);
    const found = await requireAnySection(transaction, id, section);

    if (found.removed === null)
      return;

    const back = await transaction.updateTable('sections').set({ removed_at: null }).where('id', '=', found.id).returning('id').executeTakeFirst();

    if (back === undefined)
      throw new MissingSection();

    await changeBook(transaction, author, id);
  });
}

// Brings the section back for the sake of one card, and gives its name. The other cards it had taken along
// stay in the trash, each by itself from now on, and no longer than the section would have.
async function restoreAround(transaction: Transaction<Tables>, card: string, section: string, removed: Date): Promise<string> {
  const back = await transaction.updateTable('sections').set({ removed_at: null }).where('id', '=', section).returning('name').executeTakeFirst();

  if (back === undefined)
    throw new MissingCard();

  await transaction
    .updateTable('cards')
    .set({ removed_at: removed })
    .where('section', '=', section)
    .where('removed_at', 'is', null)
    .where('id', '<>', card)
    .execute();

  return back.name;
}
