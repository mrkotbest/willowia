import { sql } from 'kysely';
import type { Database } from '../database/database.ts';

// What is read of a section wherever one is read, except how many cards it holds.
export const SECTION_COLUMNS = ['id', 'name', 'mark', 'icon', 'look', 'card_order as order', 'headings'] as const;

// How many cards a section holds, for a query that reads from the sections.
export const CARD_COUNT = sql<number>`(select count(*)::int from cards where cards.section = sections.id)`.as('cards');

// The sections with the number of their cards, counted in the same query.
export function selectSections(database: Database) {
  return database
    .selectFrom('sections')
    .select(SECTION_COLUMNS)
    .select(CARD_COUNT);
}
