import type { ListedCard } from './card.ts';
import type { Drawing } from './drawings.ts';
import type { SectionOrder } from './order.ts';
import type { Section } from './section.ts';

export interface Book {
  id: string;
  name: string;
  drawing: Drawing;
  // When anything in the book was changed last.
  changed: Date;
}

// What the shelf shows of a book.
export interface ShelvedBook extends Book {
  // How many cards it holds, and those the author sees first.
  cards: number;
  first: ListedCard[];
}

export interface OpenBook extends Book {
  order: SectionOrder;
  // In the order they are shown in.
  sections: Section[];
}
