import { MIGRATIONS, migrate } from '../src/database/migrate.ts';
import { log } from '../src/log.ts';
import { migrationUrl } from './target.ts';

try {
  const applied: string[] = await migrate(migrationUrl(process.env), MIGRATIONS);

  log.info(applied.length === 0 ? 'No migrations to apply' : `Applied: ${applied.join(', ')}`);
} catch (error) {
  log.error('Migration failed', error);
  process.exitCode = 1;
}
