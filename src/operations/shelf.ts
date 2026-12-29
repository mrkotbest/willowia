import { sql } from 'kysely';
import type { ShelvedBook } from '../books/book.ts';
import type { ListedCard } from '../books/card.ts';
import { inOrder, sectionsInOrder } from '../books/order.ts';
import type { Order, SectionOrder } from '../books/order.ts';
import type { Database } from '../database/database.ts';
import { identify } from './arrangement.ts';
import { listBooks } from './books.ts';
import { CARD_COUNT } from './section-columns.ts';

// How many cards a book shows on the shelf.
const FIRST: number = 4;

interface Counted {
  id: string;
  book: string;
  name: string;
  cards: number;
  order: Order;
  bookOrder: SectionOrder;
}

interface Placed extends ListedCard {
  section: string;
}

// The books as the list of books gives them, each with how many cards it holds and the first the author sees:
// the sections in the order of the book, then the cards in the order of each section. Few rows are read.
export async function listShelf(database: Database, author: string): Promise<ShelvedBook[]> {
  const books = await listBooks(database, author);
  const counted: Counted[] = await database
    .selectFrom('sections')
    .innerJoin('books', 'books.id', 'sections.book')
    .select(['sections.id', 'sections.book', 'sections.name', 'sections.card_order as order', 'books.section_order as bookOrder'])
    .select(CARD_COUNT)
    .where('books.author', '=', author)
    .where('sections.removed_at', 'is', null)
    .orderBy('sections.position')
    .orderBy('sections.id')
    .execute();
  const seen = new Map<string, Counted[]>();

  for (const book of books) {
    const own: Counted[] = counted.filter(function belongs(section: Counted): boolean {
      return section.book === book.id;
    });

    seen.set(book.id, sectionsInOrder(own, own[0]?.bookOrder ?? 'hand'));
  }

  const needed: Counted[] = [...seen.values()].flatMap(sectionsToReach);
  const cards: Placed[] = await readCards(database, needed);

  return books.map(function shelve(book): ShelvedBook {
    const sections: Counted[] = seen.get(book.id) ?? [];
    const first: ListedCard[] = [];

    for (const section of sectionsToReach(sections)) {
      const own: Placed[] = cards.filter(function stands(card: Placed): boolean {
        return card.section === section.id;
      });

      first.push(...inOrder(own, section.order).map(withoutSection));
    }

    return { ...book, cards: count(sections), first: first.slice(0, FIRST) };
  });
}

// The first sections, as shown, that hold enough cards.
function sectionsToReach(sections: Counted[]): Counted[] {
  const reached: Counted[] = [];
  let held: number = 0;

  for (const section of sections) {
    if (held >= FIRST)
      break;

    if (section.cards > 0) {
      reached.push(section);
      held += section.cards;
    }
  }

  return reached;
}

// A section by hand needs only its first cards; one shown by a rule needs all, to know which come first.
async function readCards(database: Database, sections: Counted[]): Promise<Placed[]> {
  if (sections.length === 0)
    return [];

  const { rows } = await sql<Placed>`
    select id, section, name, summary from (
      select cards.id, cards.section, cards.name, cards.summary, sections.card_order,
        row_number() over (partition by cards.section order by cards.position, cards.id) as place
      from cards
      join sections on sections.id = cards.section
      where cards.section = any(${sections.map(identify)}::uuid[]) and cards.removed_at is null
    ) as listed
    where place <= ${FIRST} or card_order <> 'hand'
    order by section, place
  `.execute(database);

  return rows;
}

function count(sections: Counted[]): number {
  return sections.reduce(function add(total: number, section: Counted): number {
    return total + section.cards;
  }, 0);
}

function withoutSection({ id, name, summary }: Placed): ListedCard {
  return { id, name, summary };
}
