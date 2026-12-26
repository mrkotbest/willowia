import { execFile } from 'node:child_process';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { log } from '../src/log.ts';

interface ServerProcess {
  id: number;
  parent: number;
  command: string | null;
}

const PACKAGES: string = normalise(join(import.meta.dirname, '..', 'node_modules'));
const LIST: string = 'ConvertTo-Json -Compress @(Get-CimInstance Win32_Process -Filter "Name=\'postgres.exe\'" | Select-Object @{n="id";e={$_.ProcessId}}, @{n="parent";e={$_.ParentProcessId}}, @{n="command";e={$_.CommandLine}})';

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

// On Windows a helper can outlive its server; it then holds the folder and keeps the process that started it from ending.
export async function stopLeftovers(): Promise<void> {
  if (process.platform !== 'win32') {
    return;
  }

  const { stdout } = await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', LIST]);
  const processes = JSON.parse(stdout) as ServerProcess[];
  const alive = new Set<number>();

  for (const candidate of processes) {
    alive.add(candidate.id);
  }

  for (const candidate of processes) {
    if (isOwnHelper(candidate) && !alive.has(candidate.parent)) {
      stopProcess(candidate.id);
    }
  }
}

// Told by the command line, because Windows does not know the path of a helper that was killed while starting.
function isOwnHelper(candidate: ServerProcess): boolean {
  const command: string = normalise(candidate.command ?? '');

  return command.includes(PACKAGES) && command.includes('--forkchild');
}

function normalise(path: string): string {
  return path.replaceAll('\\', '/').toLowerCase();
}

function stopProcess(id: number): void {
  try {
    process.kill(id);
  } catch (error) {
    log.error(`Process ${id} was left behind by Postgres and could not be stopped`, error);
  }
}
