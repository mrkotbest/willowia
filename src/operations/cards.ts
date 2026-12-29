import { sql } from 'kysely';
import type { Card, ExcerptedCard, ListedCard } from '../books/card.ts';
import { MOST_TEXTS } from '../books/card.ts';
import { isIdentifier } from '../books/identifier.ts';
import { inOrder, moveBeside, SIDES } from '../books/order.ts';
import type { Side } from '../books/order.ts';
import type { Text } from '../books/text.ts';
import type { Database } from '../database/database.ts';
import { NEXT_POSITION, renumber, requireListed } from './arrangement.ts';
import { changeBook } from './change-book.ts';
import { MissingCard } from './missing-card.ts';
import { lockBook, requireBook } from './require-book.ts';
import { requireChoice } from './require-choice.ts';
import { readSection, requireSection } from './sections.ts';
import { UnusableValue } from './unusable-value.ts';

// How much of the first words of a card a slip can show.
const EXCERPT: number = 600;

type Found = Omit<Card, 'texts'>;

interface Listed {
  id: string;
  name: string;
}

// Always by hand, whatever the order of the section: the page sorts them, so that a change of the order needs no new read.
export async function listCards(database: Database, author: string, book: string, section: string): Promise<ListedCard[]> {
  const { id } = await readSection(database, author, book, section);

  return selectListed(database, id).execute();
}

// The same, each with the beginning of the first text that has words, as it was written, which a slip shows.
export async function listCardsWithExcerpts(database: Database, author: string, book: string, section: string): Promise<ExcerptedCard[]> {
  const { id } = await readSection(database, author, book, section);

  return selectListed(database, id)
    .select(sql<string>`coalesce((
      select left(texts.body, ${EXCERPT}) from texts
      where texts.card = cards.id and texts.removed_at is null and texts.body ~ '\\S'
      order by texts.position, texts.id limit 1
    ), '')`.as('excerpt'))
    .execute();
}

export async function readCard(database: Database, author: string, book: string, card: string): Promise<Card> {
  const { id } = await requireBook(database, author, book);
  const found = await requireCard(database, id, card);
  const texts: Text[] = await database
    .selectFrom('texts')
    .select(['id', 'name', 'body'])
    .where('card', '=', found.id)
    .where('removed_at', 'is', null)
    .orderBy('position')
    .orderBy('id')
    .execute();

  return { ...found, texts };
}

// Last by hand, without a name, with an empty text for each heading its section starts its cards with.
export async function addCard(database: Database, author: string, book: string, section: string): Promise<string> {
  return database.transaction().execute(async function add(transaction): Promise<string> {
    const { id } = await lockBook(transaction, author, book);
    const { id: owner, headings } = await requireSection(transaction, id, section);
    const { next } = await transaction.selectFrom('cards').select(NEXT_POSITION).where('section', '=', owner).executeTakeFirstOrThrow();
    const card = await transaction.insertInto('cards').values({ section: owner, position: next }).returning('id').executeTakeFirstOrThrow();

    if (headings.length > 0) {
      await transaction
        .insertInto('texts')
        .values(headings.map(function start(name: string, position: number) {
          return { card: card.id, position, name };
        }))
        .execute();
    }

    await changeBook(transaction, author, id);

    return card.id;
  });
}

// An empty text at the end. A text taken off the card does not count, and keeps its place.
export async function addText(database: Database, author: string, book: string, card: string): Promise<string> {
  return database.transaction().execute(async function add(transaction): Promise<string> {
    const { id } = await lockBook(transaction, author, book);
    const found = await requireCard(transaction, id, card);
    const { kept, next } = await transaction
      .selectFrom('texts')
      .select([sql<number>`count(*) filter (where removed_at is null)::int`.as('kept'), NEXT_POSITION])
      .where('card', '=', found.id)
      .executeTakeFirstOrThrow();

    if (kept >= MOST_TEXTS)
      throw new UnusableValue(`A card can hold at most ${MOST_TEXTS} texts`);

    const revision: number = found.revision + 1;
    const text = await transaction.insertInto('texts').values({ card: found.id, position: next }).returning('id').executeTakeFirstOrThrow();

    await transaction.updateTable('cards').set({ revision }).where('id', '=', found.id).execute();
    await changeBook(transaction, author, id);

    return text.id;
  });
}

// A section shown by a rule first turns the order seen into the order by hand, as the author moves things in what she sees.
export async function moveCard(database: Database, author: string, book: string, card: string, neighbour: string, side: Side): Promise<void> {
  const chosen: Side = requireChoice('side', SIDES, side);

  await database.transaction().execute(async function move(transaction): Promise<void> {
    const { id } = await lockBook(transaction, author, book);
    const found = await requireCard(transaction, id, card);
    const { order } = await requireSection(transaction, id, found.section);
    const listed: Listed[] = await transaction.selectFrom('cards').select(['id', 'name']).where('section', '=', found.section).orderBy('position').orderBy('id').execute();
    const seen: Listed[] = inOrder(listed, order);
    const moved: Listed[] = moveBeside(seen, found.id, requireListed(seen, neighbour, MissingCard), chosen);

    await renumber(transaction, 'cards', moved);
    await transaction.updateTable('sections').set({ card_order: 'hand' }).where('id', '=', found.section).execute();
    await changeBook(transaction, author, id);
  });
}

// A card of another book answers like one that is not there.
export async function requireCard(database: Database, book: string, id: unknown): Promise<Found> {
  if (!isIdentifier(id))
    throw new MissingCard();

  const card = await database
    .selectFrom('cards')
    .innerJoin('sections', 'sections.id', 'cards.section')
    .select(['cards.id', 'cards.section', 'cards.name', 'cards.summary', 'cards.revision'])
    .where('cards.id', '=', id)
    .where('sections.book', '=', book)
    .executeTakeFirst();

  if (card === undefined)
    throw new MissingCard();

  return card;
}

function selectListed(database: Database, section: string) {
  return database
    .selectFrom('cards')
    .select(['id', 'name', 'summary'])
    .where('section', '=', section)
    .orderBy('position')
    .orderBy('id');
}
