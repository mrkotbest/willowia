import type { ExcerptedCard, ListedCard } from '../../books/card.ts';
import type { Side } from '../../books/order.ts';

// Changes places with the card before or after it. The card is given as it is shown, since its name is read out.
export type Step = (card: ListedCard, by: -1 | 1) => void;

// Puts a card beside another one.
export type Move = (id: string, neighbour: string, side: Side) => void;

export type Remove = (card: ListedCard) => void;

// What a card in the grid or in the list beside an open card is given, as a tile, a slip or a row.
export interface CardMember<Item extends ListedCard = ExcerptedCard> {
  card: Item;
  // Where it stands in the list, from 0, and how many there are.
  place: number;
  count: number;
  movable: boolean;
  onStep: Step;
  onMove: Move;
}

// The page of a section shows its cards with a menu, the list beside an open card does not.
export interface CardOfSection extends CardMember {
  onRemove: Remove;
}
