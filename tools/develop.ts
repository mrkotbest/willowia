import { spawn } from 'node:child_process';
import { MIGRATIONS, migrate } from '../src/database/migrate.ts';
import { log } from '../src/log.ts';
import { startCluster } from './cluster.ts';
import { ensureDatabase } from './databases.ts';
import { NEXT } from './next.ts';
import { startWorkOS } from './workos.ts';

const DATABASE: string = 'willowia';

const cluster = await startCluster('dev');
const workos = await startWorkOS();

try {
  const url: string = await ensureDatabase(cluster.url, DATABASE);

  await migrate(url, MIGRATIONS);

  const server = spawn(process.execPath, [NEXT, 'dev'], { stdio: 'inherit', env: { ...process.env, ...workos.variables, DATABASE_URL: url } });
  const code: number | null = await new Promise<number | null>(function wait(resolve, reject): void {
    server.once('error', reject);
    server.once('exit', resolve);
  });

  process.exitCode = code ?? 1;
} catch (error) {
  log.error('The development server failed', error);
  process.exitCode = 1;
} finally {
  await workos.stop();
  await cluster.stop();
}
