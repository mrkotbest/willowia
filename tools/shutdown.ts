import { execFile } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { dirname, join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { promisify } from 'node:util';
import type EmbeddedPostgres from 'embedded-postgres';
import { log } from '../src/log.ts';
import { stopLeftovers } from './leftovers.ts';

// The field the library keeps its server in; without a server its own stop has nothing left to do.
interface Owner {
  process?: ChildProcess;
}

const TIMEOUT: number = 15_000;

const run = promisify(execFile);

export async function shutDown(postgres: EmbeddedPostgres, directory: string): Promise<void> {
  const clean: boolean = process.platform !== 'win32' || await askToStop(postgres as unknown as Owner, directory);

  await stopWithin(postgres);

  if (!clean) {
    await stopLeftovers();
  }
}

// On Windows the library kills its server, and a helper that outlives it keeps this process from ending.
async function askToStop(owner: Owner, directory: string): Promise<boolean> {
  const server = owner.process;

  if (server === undefined) {
    return true;
  }

  if (server.exitCode !== null || server.signalCode !== null) {
    owner.process = undefined;

    return false;
  }

  try {
    await run(join(dirname(server.spawnfile), 'pg_ctl.exe'), ['stop', '-D', directory, '-m', 'fast', '-w', '-t', '10']);
    owner.process = undefined;

    return true;
  } catch (error) {
    log.error('Postgres did not stop when asked, so it is killed', error);

    return false;
  }
}

// The library waits forever for the exit of a server that is already dead.
async function stopWithin(postgres: EmbeddedPostgres): Promise<void> {
  const stopped: boolean = await Promise.race([stop(postgres), delay(TIMEOUT, false, { ref: false })]);

  if (!stopped) {
    log.error(`Postgres did not stop within ${TIMEOUT} ms`);
  }
}

async function stop(postgres: EmbeddedPostgres): Promise<boolean> {
  await postgres.stop();

  return true;
}
