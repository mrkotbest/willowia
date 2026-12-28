import type { Drawing } from './drawings.ts';
import type { Order } from './order.ts';
import type { Section } from './section.ts';

export interface Book {
  id: string;
  name: string;
  drawing: Drawing;
  // When anything in the book was changed last.
  changed: Date;
}

export interface OpenBook extends Book {
  order: Order;
  // In the order they are shown in.
  sections: Section[];
}
