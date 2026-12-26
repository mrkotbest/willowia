import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createDatabase, dropDatabase, uniqueDatabaseName } from './databases.ts';

export interface Scratch {
  folder: string;
  url: string;
  remove(): Promise<void>;
}

// An empty database and an empty folder for migrations, for one test alone.
export async function createScratch(clusterUrl: string): Promise<Scratch> {
  const folder: string = await mkdtemp(join(tmpdir(), 'willowia-'));
  const name: string = uniqueDatabaseName();
  const url: string = await createDatabase(clusterUrl, name);

  return {
    folder,
    url,
    async remove(): Promise<void> {
      await dropDatabase(clusterUrl, name);
      await rm(folder, { recursive: true, force: true });
    },
  };
}
