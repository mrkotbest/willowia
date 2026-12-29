import type { Generated } from 'kysely';
import type { Drawing } from '../books/drawings.ts';
import type { Order, SectionOrder } from '../books/order.ts';
import type { Icon, Look, Mark } from '../books/section.ts';
import type { Language } from '../settings/language.ts';

export interface Tables {
  authors: {
    id: Generated<string>;
    account: string;
    chosen_language: Language | null;
    browser_language: Language;
  };
  books: {
    id: Generated<string>;
    author: string;
    name: string;
    drawing: Drawing;
    section_order: Generated<SectionOrder>;
    created_at: Generated<Date>;
    changed_at: Generated<Date>;
    removed_at: Generated<Date | null>;
  };
  sections: {
    id: Generated<string>;
    book: string;
    name: string;
    position: number;
    mark: Mark | null;
    icon: Generated<Icon>;
    look: Generated<Look>;
    card_order: Generated<Order>;
    headings: Generated<string[]>;
    removed_at: Generated<Date | null>;
  };
  cards: {
    id: Generated<string>;
    section: string;
    position: number;
    name: Generated<string>;
    summary: Generated<string>;
    revision: Generated<number>;
    removed_at: Generated<Date | null>;
  };
  texts: {
    id: Generated<string>;
    card: string;
    position: number;
    name: Generated<string>;
    body: Generated<string>;
    removed_at: Generated<Date | null>;
  };
  kysely_migration: {
    name: string;
    timestamp: string;
  };
  pg_ts_config: {
    cfgname: string;
  };
}
