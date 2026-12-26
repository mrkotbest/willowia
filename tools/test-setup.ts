import type { TestProject } from 'vitest/node';
import { MIGRATIONS, migrate } from '../src/database/migrate.ts';
import { log } from '../src/log.ts';
import { createDatabase, dropDatabase, startCluster, uniqueDatabaseName } from './cluster.ts';

declare module 'vitest' {
  export interface ProvidedContext {
    clusterUrl: string;
    databaseUrl: string;
  }
}

// A failing start must fail the whole run, never skip the tests that need the database.
export default async function setup(project: TestProject): Promise<() => Promise<void>> {
  const cluster = await startCluster('test');
  const name: string = uniqueDatabaseName();

  try {
    const url: string = await createDatabase(cluster.url, name);

    await migrate(url, MIGRATIONS);
    project.provide('clusterUrl', cluster.url);
    project.provide('databaseUrl', url);
  } catch (error) {
    log.error('The test database was not prepared', error);
    await cluster.stop();
    throw error;
  }

  return async function teardown(): Promise<void> {
    try {
      await dropDatabase(cluster.url, name);
    } catch (error) {
      log.error('The test database was not dropped', error);
    } finally {
      await cluster.stop();
    }
  };
}
