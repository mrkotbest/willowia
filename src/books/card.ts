import type { Text, TextChange } from './text.ts';

export const LONGEST_SUMMARY: number = 200;

// How many texts a card can hold.
export const MOST_TEXTS: number = 100;

// What a list shows of a card. A card may stay without a name.
export interface ListedCard {
  id: string;
  name: string;
  summary: string;
}

// A card with the beginning of its first text that has words, which a slip shows.
export interface ExcerptedCard extends ListedCard {
  excerpt: string;
}

export interface Card extends ListedCard {
  section: string;
  // Grows with everything that is written on the card.
  revision: number;
  texts: Text[];
}

// What of a card is changed; whatever is not named stays.
export interface CardChange {
  name?: string;
  summary?: string;
  texts?: TextChange[];
}
