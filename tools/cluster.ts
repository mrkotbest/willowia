import { existsSync } from 'node:fs';
import { cp, mkdir, readdir, rename, rm } from 'node:fs/promises';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import EmbeddedPostgres from 'embedded-postgres';
import { log } from '../src/log.ts';
import { isRunning, stopLeftovers } from './leftovers.ts';

const ROOT: string = join(import.meta.dirname, '..', '.postgres');
const TEMPLATE: string = join(ROOT, 'template');
const USER: string = 'postgres';
const PASSWORD: string = 'postgres';
const STOP_TIMEOUT: number = 15_000;

// A folder in use by one run only ends with the id of its process, so that a later run knows when to remove it.
const OWNED: RegExp = /-(\d+)$/;

// The default Windows locale makes initdb pick WIN1251, which has no Russian text search configuration.
const INITDB_FLAGS: string[] = [
  '--encoding=UTF8',
  '--locale=C',
  '--locale-provider=builtin',
  '--builtin-locale=C.UTF-8',
  '--no-sync',
];

// Loopback only, so that no firewall prompt appears and nothing else on the network can connect.
const SERVER_FLAGS: string[] = ['-c', 'fsync=off', '-c', 'listen_addresses=127.0.0.1'];

interface Cluster {
  url: string;
  stop(): Promise<void>;
}

export async function startCluster(name: string): Promise<Cluster> {
  const directory: string = join(ROOT, name);

  await removeAbandoned();

  if (!existsSync(directory)) {
    await publish(await copyTemplate(name), directory);
  }

  await stopLeftovers(directory);

  return start(directory);
}

export async function startTemporaryCluster(): Promise<Cluster> {
  await removeAbandoned();

  const directory: string = await copyTemplate('test');
  const cluster = await start(directory);

  return {
    url: cluster.url,
    async stop(): Promise<void> {
      await cluster.stop();
      await remove(directory);
    },
  };
}

async function start(directory: string): Promise<Cluster> {
  const port: number = await findPort();
  const output: string[] = [];
  let starting: boolean = true;
  const postgres = createPostgres(directory, port, function collect(message: string): void {
    if (starting) {
      output.push(message);
    }
  });

  try {
    await postgres.start();
  } catch (error) {
    // The library rejects with nothing at all when the server exits early, so its own output is the only explanation.
    log.error('Postgres did not start', error);
    throw new Error(`Postgres did not start in ${directory}. Is it already running there?\n${output.join('')}`, { cause: error });
  }

  starting = false;

  return {
    url: `postgres://${USER}:${PASSWORD}@127.0.0.1:${port}/${USER}`,
    async stop(): Promise<void> {
      await stopWithin(postgres);
    },
  };
}

// Setting a cluster up takes seconds and copying one does not, so it is set up once for the whole worktree.
async function copyTemplate(name: string): Promise<string> {
  if (!existsSync(TEMPLATE)) {
    const draft: string = await prepareOwned('template');

    await createPostgres(draft, 0, function ignore(): void {}).initialise();
    await publish(draft, TEMPLATE);
  }

  const copy: string = await prepareOwned(name);

  await cp(TEMPLATE, copy, { recursive: true });

  return copy;
}

async function prepareOwned(name: string): Promise<string> {
  const directory: string = join(ROOT, `${name}-${process.pid}`);

  await mkdir(ROOT, { recursive: true });
  await remove(directory);

  return directory;
}

// A folder appears under its final name only when complete, whether a run is interrupted or two start at once.
async function publish(draft: string, directory: string): Promise<void> {
  try {
    await rename(draft, directory);
  } catch (error) {
    if (!existsSync(directory)) {
      throw error;
    }

    log.info(`Another run has just prepared ${directory}`);
    await remove(draft);
  }
}

async function removeAbandoned(): Promise<void> {
  if (!existsSync(ROOT)) {
    return;
  }

  for (const name of await readdir(ROOT)) {
    const owner: string | undefined = OWNED.exec(name)?.[1];

    if (owner !== undefined && !isRunning(Number(owner))) {
      await stopLeftovers(join(ROOT, name));
      await remove(join(ROOT, name));
    }
  }
}

// Windows keeps the files of a process that has just ended locked for a moment.
async function remove(directory: string): Promise<void> {
  await rm(directory, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
}

function createPostgres(directory: string, port: number, onLog: (message: string) => void): EmbeddedPostgres {
  return new EmbeddedPostgres({
    databaseDir: directory,
    port,
    user: USER,
    password: PASSWORD,
    initdbFlags: INITDB_FLAGS,
    postgresFlags: SERVER_FLAGS,
    onLog,
    onError: function report(error: unknown): void {
      log.error('Postgres reported an error', error);
    },
  });
}

// The library waits forever for the exit of a server that is already dead.
async function stopWithin(postgres: EmbeddedPostgres): Promise<void> {
  const stopped: boolean = await Promise.race([stop(postgres), delay(STOP_TIMEOUT, false, { ref: false })]);

  if (!stopped) {
    log.error(`Postgres did not stop within ${STOP_TIMEOUT} ms`);
  }
}

async function stop(postgres: EmbeddedPostgres): Promise<boolean> {
  await postgres.stop();

  return true;
}

function findPort(): Promise<number> {
  return new Promise(function find(resolve, reject): void {
    const server = createServer();

    server.once('error', reject);
    server.listen(0, '127.0.0.1', function listening(): void {
      const address = server.address();

      server.close(function closed(): void {
        if (address !== null && typeof address === 'object') {
          resolve(address.port);

          return;
        }

        reject(new Error('Could not find a free port'));
      });
    });
  });
}
