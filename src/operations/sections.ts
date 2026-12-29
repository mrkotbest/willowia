import { isIdentifier } from '../books/identifier.ts';
import { moveBeside, ORDERS, SECTION_ORDERS, SIDES, sectionsInOrder } from '../books/order.ts';
import type { Order, SectionOrder, Side } from '../books/order.ts';
import { ICONS, LOOKS } from '../books/section.ts';
import type { Icon, Look, Section, SectionChange } from '../books/section.ts';
import type { Database } from '../database/database.ts';
import { LANGUAGES } from '../settings/language.ts';
import type { Language } from '../settings/language.ts';
import { NEXT_POSITION, renumber, requireListed, withoutRemoved } from './arrangement.ts';
import { changeBook } from './change-book.ts';
import { requireHeadings } from './headings.ts';
import { MissingSection } from './missing-section.ts';
import { requireName } from './names.ts';
import { PlotOrder } from './plot-order.ts';
import { lockBook, requireBook } from './require-book.ts';
import { requireChoice, requireOptionalChoice } from './require-choice.ts';
import { SECTION_COLUMNS, selectSections } from './section-columns.ts';
import { readStartingTexts } from './starting-texts.ts';

interface Options {
  language?: Language;
}

export async function readSection(database: Database, author: string, book: string, section: string): Promise<Section> {
  const { id } = await requireBook(database, author, book);

  return requireSection(database, id, section);
}

// Last by hand, with the icon and the look a new section starts with, and the heading Description for its cards.
// The site says which language it is shown in; without one the heading is in the language kept with the account.
export async function addSection(database: Database, author: string, book: string, name: string, { language }: Options = {}): Promise<Section> {
  const usable: string = requireName(name);
  const spoken: Language | undefined = requireOptionalChoice('language', LANGUAGES, language);

  return database.transaction().execute(async function add(transaction): Promise<Section> {
    const { id } = await lockBook(transaction, author, book);
    const texts = await readStartingTexts(transaction, author, spoken);
    const { next } = await transaction.selectFrom('sections').select(NEXT_POSITION).where('book', '=', id).executeTakeFirstOrThrow();
    const section = await transaction
      .insertInto('sections')
      .values({ book: id, name: usable, position: next, mark: null, headings: texts.headings.others })
      .returning(SECTION_COLUMNS)
      .executeTakeFirstOrThrow();

    await changeBook(transaction, author, id);

    return { ...section, cards: 0 };
  });
}

// Everything in the change is checked before anything is written, so that a value that cannot be used leaves the section as it was.
// The cards that exist keep the headings of their texts.
export async function changeSection(database: Database, author: string, book: string, section: string, change: SectionChange): Promise<void> {
  const name: string | undefined = change.name === undefined ? undefined : requireName(change.name);
  const icon: Icon | undefined = requireOptionalChoice('icon', ICONS, change.icon);
  const look: Look | undefined = requireOptionalChoice('look', LOOKS, change.look);
  const order: Order | undefined = requireOptionalChoice('order', ORDERS, change.order);
  const headings: string[] | undefined = requireHeadings(change.headings);

  await database.transaction().execute(async function update(transaction): Promise<void> {
    const { id } = await lockBook(transaction, author, book);
    const found = await requireSection(transaction, id, section);

    if (found.mark === 'plot' && order !== undefined && order !== 'hand')
      throw new PlotOrder();

    if (name === undefined && icon === undefined && look === undefined && order === undefined && headings === undefined)
      return;

    await transaction.updateTable('sections').set({ name, icon, look, card_order: order, headings }).where('id', '=', found.id).execute();
    await changeBook(transaction, author, id);
  });
}

// A book shown by a rule first turns the order seen into the order by hand, as the author moves things in what she sees.
export async function moveSection(database: Database, author: string, book: string, section: string, neighbour: string, side: Side): Promise<void> {
  const chosen: Side = requireChoice('side', SIDES, side);

  await database.transaction().execute(async function move(transaction): Promise<void> {
    const { id, order } = await lockBook(transaction, author, book);
    const listed = await selectSections(transaction).select('removed_at as removed').where('book', '=', id).orderBy('position').orderBy('id').execute();
    const seen = sectionsInOrder(listed, order);
    const there = withoutRemoved(seen);
    const moved = moveBeside(seen, requireListed(there, section, MissingSection), requireListed(there, neighbour, MissingSection), chosen);

    await renumber(transaction, 'sections', moved);
    await changeBook(transaction, author, id, { section_order: 'hand' });
  });
}

// Only the rule changes: the order by hand is kept, and comes back with it.
export async function orderSections(database: Database, author: string, book: string, order: SectionOrder): Promise<void> {
  await changeBook(database, author, book, { section_order: requireChoice('order', SECTION_ORDERS, order) });
}

// A section in the trash answers like one that is not there.
export async function requireSection(database: Database, book: string, id: unknown): Promise<Section> {
  const { removed, ...section } = await requireAnySection(database, book, id);

  if (removed !== null)
    throw new MissingSection();

  return section;
}

// The same for one that may lie in the trash, with the time since when it does.
export async function requireAnySection(database: Database, book: string, id: unknown): Promise<Section & { removed: Date | null }> {
  if (!isIdentifier(id))
    throw new MissingSection();

  const section = await selectSections(database).select('removed_at as removed').where('id', '=', id).where('book', '=', book).executeTakeFirst();

  if (section === undefined)
    throw new MissingSection();

  return section;
}
