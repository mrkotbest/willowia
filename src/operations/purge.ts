import { sql } from 'kysely';
import { DAYS_KEPT } from '../books/trash.ts';
import type { Database } from '../database/database.ts';

// Whatever can be deleted, from the widest to the narrowest. What one of them holds goes with it by the rules of the tables.
export const PURGED = ['books', 'sections', 'cards', 'texts'] as const;

// Takes what has been in the trash for its time out of the database for good, and gives how many things that were.
// It can run at any time and as often as anyone likes, as it never takes a thing before its day.
export async function purgeTrash(database: Database): Promise<number> {
  let gone: number = 0;

  for (const table of PURGED) {
    const { numAffectedRows } = await sql`
      delete from ${sql.table(table)} where removed_at <= now() - make_interval(days => ${DAYS_KEPT})
    `.execute(database);

    gone += Number(numAffectedRows ?? 0);
  }

  return gone;
}
