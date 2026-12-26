import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import EmbeddedPostgres from 'embedded-postgres';
import { Client } from 'pg';
import type { QueryResult } from 'pg';
import { log } from '../src/log.ts';

const ROOT: string = join(import.meta.dirname, '..', '.postgres');
const USER: string = 'postgres';
const PASSWORD: string = 'postgres';
const STOP_TIMEOUT: number = 15_000;
const DATABASE_NAME: RegExp = /^[a-z][a-z0-9_]*$/;

// Written once initdb has finished, because an interrupted initdb leaves a folder that looks usable.
const READY_FILE: string = 'willowia.ready';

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

export interface Cluster {
  url: string;
  stop(): Promise<void>;
}

export async function startCluster(name: string): Promise<Cluster> {
  const directory: string = join(ROOT, name);
  const port: number = await findPort();
  const output: string[] = [];
  const postgres = new EmbeddedPostgres({
    databaseDir: directory,
    port,
    user: USER,
    password: PASSWORD,
    initdbFlags: INITDB_FLAGS,
    postgresFlags: SERVER_FLAGS,
    onLog: function collect(message: string): void {
      output.push(message);
    },
    onError: function report(error: unknown): void {
      log.error('Postgres reported an error', error);
    },
  });

  try {
    if (!existsSync(join(directory, READY_FILE))) {
      await rm(directory, { recursive: true, force: true });
      await postgres.initialise();
      await writeFile(join(directory, READY_FILE), '');
    }

    await postgres.start();
  } catch (error) {
    // The library rejects with nothing at all when the server exits early, so its own output is the only explanation.
    log.error('Postgres did not start', error);
    throw new Error(`Postgres did not start:\n${output.join('')}`, { cause: error });
  }

  output.length = 0;

  return {
    url: `postgres://${USER}:${PASSWORD}@127.0.0.1:${port}/${USER}`,
    async stop(): Promise<void> {
      await stopWithin(postgres);
    },
  };
}

export function uniqueDatabaseName(): string {
  return `willowia_${randomUUID().replaceAll('-', '')}`;
}

export async function createDatabase(url: string, name: string): Promise<string> {
  await query(url, `create database ${quote(name)}`);

  return databaseUrl(url, name);
}

export async function ensureDatabase(url: string, name: string): Promise<string> {
  const found = await query(url, 'select 1 from pg_database where datname = $1', [name]);

  if (found.rowCount === 0) {
    return createDatabase(url, name);
  }

  return databaseUrl(url, name);
}

export async function dropDatabase(url: string, name: string): Promise<void> {
  await query(url, `drop database if exists ${quote(name)} with (force)`);
}

async function query(url: string, text: string, values: string[] = []): Promise<QueryResult> {
  const client = new Client({ connectionString: url });

  await client.connect();

  try {
    return await client.query(text, values);
  } finally {
    await client.end();
  }
}

function quote(name: string): string {
  if (!DATABASE_NAME.test(name)) {
    throw new Error(`"${name}" is not a plain lower-case database name`);
  }

  return `"${name}"`;
}

function databaseUrl(url: string, name: string): string {
  const result = new URL(url);

  result.pathname = `/${name}`;

  return result.toString();
}

// The library waits forever for the exit of a server that is already dead.
async function stopWithin(postgres: EmbeddedPostgres): Promise<void> {
  const stopped: boolean = await Promise.race([postgres.stop().then(() => true), delay(STOP_TIMEOUT, false, { ref: false })]);

  if (!stopped) {
    log.error(`Postgres did not stop within ${STOP_TIMEOUT} ms`);
  }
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
