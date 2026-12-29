import { sql } from 'kysely';
import type { Transaction } from 'kysely';
import { isIdentifier } from '../books/identifier.ts';
import type { Tables } from '../database/tables.ts';
import type { Refusal } from './refusal.ts';

// The place after the last one of a list, the first place when it is empty.
export const NEXT_POSITION = sql<number>`coalesce(max(position), -1) + 1`.as('next');

// The identifier as the list has it: the database writes identifiers in lower case, whatever case the browser sent.
// The refusal is thrown when the list does not hold it.
export function requireListed(listed: { id: string }[], id: unknown, missing: new () => Refusal): string {
  const found = listed.find(function matches(item: { id: string }): boolean {
    return isIdentifier(id) && item.id === id.toLowerCase();
  });

  if (found === undefined)
    throw new missing();

  return found.id;
}

// What lies in the trash keeps its place among the others, but nothing is moved from there or beside it.
export function withoutRemoved<Item extends { removed: Date | null }>(listed: Item[]): Item[] {
  return listed.filter(function isThere({ removed }): boolean {
    return removed === null;
  });
}

export function identify(item: { id: string }): string {
  return item.id;
}

// The places of the list start at zero, though the database counts the things it is given from one.
export async function renumber(transaction: Transaction<Tables>, table: 'sections' | 'cards', listed: { id: string }[]): Promise<void> {
  await sql`
    update ${sql.table(table)} set position = ordered.place - 1
    from unnest(${listed.map(identify)}::uuid[]) with ordinality as ordered(id, place)
    where ${sql.table(table)}.id = ordered.id
  `.execute(transaction);
}
