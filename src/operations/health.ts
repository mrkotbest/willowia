import type { Database } from '../database/database.ts';

interface Health {
  migration: string;
  russianSearch: boolean;
}

export async function checkHealth(database: Database): Promise<Health> {
  const [newest, russian] = await Promise.all([
    database.selectFrom('kysely_migration').select('name').orderBy('timestamp', 'desc').orderBy('name', 'desc').limit(1).executeTakeFirstOrThrow(),
    database.selectFrom('pg_ts_config').select('cfgname').where('cfgname', '=', 'russian').executeTakeFirst(),
  ]);

  return { migration: newest.name, russianSearch: russian !== undefined };
}
