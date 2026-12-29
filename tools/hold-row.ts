import { sql } from 'kysely';
import { expect } from 'vitest';
import type { Database } from '../src/database/database.ts';

// Deletes a row for good without letting others see it yet. The function it gives does let them, once somebody waits for the row.
export async function holdRow(database: Database, table: 'sections' | 'cards', id: string): Promise<() => Promise<void>> {
  const holding = await database.startTransaction().execute();
  const { rows: [holder] } = await sql<{ pid: number }>`select pg_backend_pid() as pid`.execute(holding);

  await sql`delete from ${sql.table(table)} where id = ${id}`.execute(holding);

  async function isAwaited(): Promise<boolean> {
    const { rows } = await sql`select 1 from pg_stat_activity where ${holder?.pid}::int = any(pg_blocking_pids(pid))`.execute(database);

    return rows.length > 0;
  }

  return async function letGo(): Promise<void> {
    await expect.poll(isAwaited).toBe(true);
    await holding.commit().execute();
  };
}
