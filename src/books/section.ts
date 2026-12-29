import type { Order } from './order.ts';

// How many headings the texts of a new card can start with.
export const MOST_HEADINGS: number = 40;

// What tells the two sections the site depends on from the others, whatever the author calls them.
export type Mark = 'characters' | 'plot';

export const ICONS = ['people', 'route', 'dictionary', 'notes', 'places', 'things', 'shapes'] as const;

export type Icon = (typeof ICONS)[number];

// How the cards of a section are shown.
export const LOOKS = ['portraits', 'slips'] as const;

export type Look = (typeof LOOKS)[number];

export interface Section {
  id: string;
  name: string;
  mark: Mark | null;
  icon: Icon;
  look: Look;
  // The order its cards stand in.
  order: Order;
  // What the texts of a new card are called.
  headings: string[];
  // How many cards it holds.
  cards: number;
}

// What of a section is changed; whatever is not named stays.
export interface SectionChange {
  name?: string;
  icon?: Icon;
  look?: Look;
  order?: Order;
  headings?: string[];
}
