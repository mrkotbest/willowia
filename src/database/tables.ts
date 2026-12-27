import type { Generated } from 'kysely';
import type { Language } from '../settings/language.ts';

// What tells the two sections the site depends on from the others, whatever the author calls them.
export type Mark = 'characters' | 'plot';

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
    created_at: Generated<Date>;
  };
  sections: {
    id: Generated<string>;
    book: string;
    name: string;
    position: number;
    mark: Mark | null;
  };
  kysely_migration: {
    name: string;
    timestamp: string;
  };
  pg_ts_config: {
    cfgname: string;
  };
}
