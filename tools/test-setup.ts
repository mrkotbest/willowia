import type { TestProject } from 'vitest/node';
import { MIGRATIONS, migrate } from '../src/database/migrate.ts';
import { log } from '../src/log.ts';
import { startTemporaryCluster } from './cluster.ts';
import { createDatabase, uniqueDatabaseName } from './databases.ts';

declare module 'vitest' {
  export interface ProvidedContext {
    clusterUrl: string;
    databaseUrl: string;
  }
}

// A failing start must fail the whole run, never skip the tests that need the database.
export default async function setup(project: TestProject): Promise<() => Promise<void>> {
  const cluster = await startTemporaryCluster();

  try {
    const url: string = await createDatabase(cluster.url, uniqueDatabaseName());

    await migrate(url, MIGRATIONS);
    project.provide('clusterUrl', cluster.url);
    project.provide('databaseUrl', url);
  } catch (error) {
    log.error('The test database was not prepared', error);
    await cluster.stop();
    throw error;
  }

  return async function teardown(): Promise<void> {
    await cluster.stop();
  };
}
