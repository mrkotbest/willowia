import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { log } from '../src/log.ts';

interface ServerProcess {
  id: number;
  parent: number;
  path: string | null;
  command: string | null;
}

const PACKAGES: string = join(import.meta.dirname, '..', 'node_modules').toLowerCase();
const LIST: string = 'ConvertTo-Json -Compress @(Get-CimInstance Win32_Process -Filter "Name=\'postgres.exe\'" | Select-Object @{n="id";e={$_.ProcessId}}, @{n="parent";e={$_.ParentProcessId}}, @{n="path";e={$_.ExecutablePath}}, @{n="command";e={$_.CommandLine}})';

const run = promisify(execFile);

export function isRunning(id: number): boolean {
  try {
    process.kill(id, 0);

    return true;
  } catch (error) {
    const code: string | undefined = (error as NodeJS.ErrnoException).code;

    if (code !== 'ESRCH') {
      log.error(`Process ${id} could not be examined, so it counts as running`, error);
    }

    return code !== 'ESRCH';
  }
}

// On Windows the helpers of a killed server live on and hold its folder, so that no new server starts there.
export async function stopLeftovers(directory: string): Promise<void> {
  const server: number | undefined = await readServerId(directory);

  if (process.platform !== 'win32' || server === undefined) {
    return;
  }

  const { stdout } = await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', LIST]);
  const processes = (JSON.parse(stdout) as ServerProcess[]).filter(isOurs);
  const alive: boolean = processes.some(function isServer(candidate): boolean {
    return candidate.id === server;
  });

  if (alive) {
    return;
  }

  for (const candidate of processes) {
    if (candidate.parent === server && isHelper(candidate)) {
      stopProcess(candidate.id);
    }
  }
}

function isOurs(candidate: ServerProcess): boolean {
  return candidate.path?.toLowerCase().startsWith(PACKAGES) === true;
}

// Windows gives the id of a dead server to any new process, which may have started a healthy server of its own.
function isHelper(candidate: ServerProcess): boolean {
  return candidate.command?.includes('--forkchild') === true;
}

function stopProcess(id: number): void {
  try {
    process.kill(id);
  } catch (error) {
    log.error(`Process ${id} was left behind by Postgres and could not be stopped`, error);
  }
}

async function readServerId(directory: string): Promise<number | undefined> {
  try {
    const text: string = await readFile(join(directory, 'postmaster.pid'), 'utf8');

    return Number.parseInt(text, 10);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      log.error('The lock file of Postgres could not be read', error);
    }

    return undefined;
  }
}
