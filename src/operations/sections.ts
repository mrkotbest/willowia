import { sql } from 'kysely';
import { isIdentifier } from '../books/identifier.ts';
import { inOrder, moveBeside, ORDERS, SIDES } from '../books/order.ts';
import type { Order, Side } from '../books/order.ts';
import { ICONS, LOOKS } from '../books/section.ts';
import type { Icon, Look, Section, SectionChange } from '../books/section.ts';
import type { Database } from '../database/database.ts';
import { changeBook } from './change-book.ts';
import { MissingSection } from './missing-section.ts';
import { requireName } from './names.ts';
import { lockBook, requireBook } from './require-book.ts';
import { requireChoice, requireOptionalChoice } from './require-choice.ts';
import { SECTION_COLUMNS } from './section-columns.ts';

interface Listed {
  id: string;
  name: string;
}

export async function readSection(database: Database, author: string, book: string, section: string): Promise<Section> {
  const { id } = await requireBook(database, author, book);

  return requireSection(database, id, section);
}

// Last by hand, with the icon and the look a new section starts with.
export async function addSection(database: Database, author: string, book: string, name: string): Promise<Section> {
  const usable: string = requireName(name);

  return database.transaction().execute(async function add(transaction): Promise<Section> {
    const { id } = await lockBook(transaction, author, book);
    const { next } = await transaction.selectFrom('sections').select(sql<number>`coalesce(max(position), -1) + 1`.as('next')).where('book', '=', id).executeTakeFirstOrThrow();
    const section = await transaction.insertInto('sections').values({ book: id, name: usable, position: next, mark: null }).returning(SECTION_COLUMNS).executeTakeFirstOrThrow();

    await changeBook(transaction, author, id);

    return section;
  });
}

// Everything in the change is checked before anything is written, so that a value that cannot be used leaves the section as it was.
export async function changeSection(database: Database, author: string, book: string, section: string, change: SectionChange): Promise<void> {
  const name: string | undefined = change.name === undefined ? undefined : requireName(change.name);
  const icon: Icon | undefined = requireOptionalChoice('icon', ICONS, change.icon);
  const look: Look | undefined = requireOptionalChoice('look', LOOKS, change.look);

  await database.transaction().execute(async function update(transaction): Promise<void> {
    const { id } = await lockBook(transaction, author, book);
    const found = await requireSection(transaction, id, section);

    if (name === undefined && icon === undefined && look === undefined)
      return;

    await transaction.updateTable('sections').set({ name, icon, look }).where('id', '=', found.id).execute();
    await changeBook(transaction, author, id);
  });
}

// A book shown by a rule first turns the order seen into the order by hand, as the author moves things in what she sees.
export async function moveSection(database: Database, author: string, book: string, section: string, neighbour: string, side: Side): Promise<void> {
  const chosen: Side = requireChoice('side', SIDES, side);

  await database.transaction().execute(async function move(transaction): Promise<void> {
    const { id, order } = await lockBook(transaction, author, book);
    const listed = await transaction.selectFrom('sections').select(['id', 'name']).where('book', '=', id).orderBy('position').orderBy('id').execute();
    const seen: Listed[] = inOrder(listed, order);
    const moved: Listed[] = moveBeside(seen, requireListed(seen, section), requireListed(seen, neighbour), chosen);

    // The list is numbered from one by the database.
    await sql`
      update sections set position = ordered.place - 1
      from unnest(${moved.map(identify)}::uuid[]) with ordinality as ordered(id, place)
      where sections.id = ordered.id
    `.execute(transaction);
    await changeBook(transaction, author, id, { section_order: 'hand' });
  });
}

// Only the rule changes: the order by hand is kept, and comes back with it.
export async function orderSections(database: Database, author: string, book: string, order: Order): Promise<void> {
  await changeBook(database, author, book, { section_order: requireChoice('order', ORDERS, order) });
}

async function requireSection(database: Database, book: string, id: unknown): Promise<Section> {
  if (!isIdentifier(id))
    throw new MissingSection();

  const section = await database.selectFrom('sections').select(SECTION_COLUMNS).where('id', '=', id).where('book', '=', book).executeTakeFirst();

  if (section === undefined)
    throw new MissingSection();

  return section;
}

function requireListed(sections: Listed[], id: unknown): string {
  // The database writes identifiers in lower case, whatever case the browser sent.
  const found = sections.find(function matches(section: Listed): boolean {
    return isIdentifier(id) && section.id === id.toLowerCase();
  });

  if (found === undefined)
    throw new MissingSection();

  return found.id;
}

function identify(section: Listed): string {
  return section.id;
}
