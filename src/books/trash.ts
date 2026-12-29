import type { Icon } from './section.ts';

// How many days a deleted thing can be taken back before it is gone for good.
export const DAYS_KEPT: number = 30;

interface Removed {
  id: string;
  name: string;
  // Since when it lies in the trash.
  removed: Date;
}

export interface TrashedBook extends Removed {
  kind: 'book';
}

export interface TrashedSection extends Removed {
  kind: 'section';
  icon: Icon;
  // How many cards went with it. Those that were deleted before are not among them.
  cards: number;
}

export interface TrashedCard extends Removed {
  kind: 'card';
  // The name of its section.
  section: string;
}

// A thing that lies in the trash by itself. What it holds went with it and is not listed.
export type Trashed = TrashedBook | TrashedSection | TrashedCard;
