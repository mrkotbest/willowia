import type { TestProject } from 'vitest/node';
import { startTestDatabase } from './test-database.ts';

declare module 'vitest' {
  export interface ProvidedContext {
    clusterUrl: string;
    databaseUrl: string;
  }
}

export default async function setup(project: TestProject): Promise<() => Promise<void>> {
  const database = await startTestDatabase();

  project.provide('clusterUrl', database.clusterUrl);
  project.provide('databaseUrl', database.url);

  return async function teardown(): Promise<void> {
    await database.stop();
  };
}
