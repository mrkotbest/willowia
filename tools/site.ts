import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { log } from '../src/log.ts';
import { NEXT } from './next.ts';
import { findPort } from './port.ts';

export interface Site {
  address: string;
  stop(): Promise<void>;
}

// Loopback only, so that no firewall prompt appears and nothing else on the network can connect.
const HOST: string = '127.0.0.1';

// Next.js calls every loopback address by this name, and a cookie belongs to one name only.
const NAME: string = 'localhost';
const TIMEOUT: number = 30_000;
const PAUSE: number = 250;

// Starts the site as it was built. Playwright's own way of starting a server kills it by force on Windows,
// and Postgres then leaves helpers behind.
export async function startSite(variables: Record<string, string>): Promise<Site> {
  const port: number = await findPort();
  const address: string = `http://${NAME}:${port}`;
  const server = spawn(process.execPath, [NEXT, 'start', '--hostname', HOST, '--port', String(port)], { stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, ...variables } });

  async function stop(): Promise<void> {
    if (server.exitCode !== null || server.signalCode !== null)
      return;

    const exit = once(server, 'exit');

    server.kill();
    await exit;
  }

  try {
    await waitFor(address, server);
  } catch (error) {
    log.error('The site was not started', error);
    await stop();
    throw error;
  }

  return { address, stop };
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
    const response = await fetch(address, { signal: AbortSignal.timeout(TIMEOUT) });

    return response.ok;
  } catch (error) {
    log.info(`Waiting for the site: ${String(error)}`);

    return false;
  }
}
