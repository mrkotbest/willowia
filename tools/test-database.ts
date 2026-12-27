import { MIGRATIONS, migrate } from '../src/database/migrate.ts';
import { log } from '../src/log.ts';
import { startTemporaryCluster } from './cluster.ts';
import { createDatabase, uniqueDatabaseName } from './databases.ts';

interface TestDatabase {
  clusterUrl: string;
  url: string;
  stop(): Promise<void>;
}

// A failing start must fail the whole run, never skip the tests that need the database.
export async function startTestDatabase(): Promise<TestDatabase> {
  const cluster = await startTemporaryCluster();

  try {
    const url: string = await createDatabase(cluster.url, uniqueDatabaseName());

    await migrate(url, MIGRATIONS);

    return {
      clusterUrl: cluster.url,
      url,
      async stop(): Promise<void> {
        await cluster.stop();
      },
    };
  } catch (error) {
    log.error('The test database was not prepared', error);
    await cluster.stop();
    throw error;
  }
}
