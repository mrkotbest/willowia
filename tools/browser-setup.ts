import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { setTimeout as delay } from 'node:timers/promises';
import { MIGRATIONS, migrate } from '../src/database/migrate.ts';
import { log } from '../src/log.ts';
import { startTemporaryCluster } from './cluster.ts';
import { createDatabase, uniqueDatabaseName } from './databases.ts';
import { findPort } from './port.ts';

const NEXT: string = createRequire(import.meta.url).resolve('next/dist/bin/next');
const TIMEOUT: number = 30_000;
const PAUSE: number = 250;

// Playwright's own way of starting a server kills it by force on Windows, and Postgres then leaves helpers behind.
export default async function setup(): Promise<() => Promise<void>> {
  const cluster = await startTemporaryCluster();
  let server: ChildProcess | undefined;

  async function teardown(): Promise<void> {
    await stop(server);
    await cluster.stop();
  }

  try {
    const url: string = await createDatabase(cluster.url, uniqueDatabaseName());
    const port: number = await findPort();
    const address: string = `http://localhost:${port}`;

    await migrate(url, MIGRATIONS);
    server = spawn(process.execPath, [NEXT, 'start', '--port', String(port)], { stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, DATABASE_URL: url } });
    await waitFor(address, server);
    process.env.SITE_URL = address;
  } catch (error) {
    log.error('The site was not started for the browser tests', error);
    await teardown();
    throw error;
  }

  return teardown;
}

async function waitFor(address: string, server: ChildProcess): Promise<void> {
  const deadline: number = Date.now() + TIMEOUT;

  while (Date.now() < deadline) {
    if (server.exitCode !== null)
      throw new Error(`The site stopped with code ${server.exitCode}. Has it been built?`);

    if (await answers(address))
      return;

    await delay(PAUSE);
  }

  throw new Error(`The site did not answer at ${address} within ${TIMEOUT} ms`);
}

async function answers(address: string): Promise<boolean> {
  try {
    await fetch(address);

    return true;
  } catch (error) {
    log.info(`Waiting for the site: ${String(error)}`);

    return false;
  }
}

async function stop(server: ChildProcess | undefined): Promise<void> {
  if (server === undefined || server.exitCode !== null || server.signalCode !== null)
    return;

  const exit = once(server, 'exit');

  server.kill();
  await exit;
}
