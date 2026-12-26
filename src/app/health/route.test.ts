import { createServer } from 'node:net';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, inject, it, vi } from 'vitest';

// A fresh module, because the route creates its database connection once and keeps it.
async function loadRoute(): Promise<typeof import('./route.ts')> {
  vi.resetModules();

  return import('./route.ts');
}

describe('GET /health', function () {
  afterEach(function () {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('answers with the health of the database, never cached', async function () {
    vi.stubEnv('DATABASE_URL', inject('databaseUrl'));

    const { GET } = await loadRoute();
    const response = await GET();

    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual({
      migration: expect.stringMatching(/^\d{8}T\d{6}-/) as unknown,
      russianSearch: true,
    });
  });

  it('answers 503 without detail when the database cannot be reached, and logs why', async function () {
    const logged = vi.spyOn(console, 'error').mockImplementation(function () {});

    vi.stubEnv('DATABASE_URL', 'postgres://postgres:secret@127.0.0.1:1/willowia');

    const { GET } = await loadRoute();
    const response = await GET();

    expect(response.status).toBe(503);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(await response.json()).toEqual({ error: 'database unavailable' });
    expect(logged).toHaveBeenCalledWith('Health check failed', expect.any(Error));
  });

  it('answers 503 when the database accepts a connection but never speaks', async function () {
    const silent = createServer();

    await new Promise<void>(function listen(resolve): void {
      silent.listen(0, '127.0.0.1', resolve);
    });

    vi.spyOn(console, 'error').mockImplementation(function () {});
    vi.stubEnv('DATABASE_URL', `postgres://postgres:secret@127.0.0.1:${(silent.address() as AddressInfo).port}/willowia`);

    const { GET } = await loadRoute();
    const response = await GET();

    silent.close();

    expect(response.status).toBe(503);
  }, 9000);

  it('answers 503 when the connection string is missing', async function () {
    vi.spyOn(console, 'error').mockImplementation(function () {});
    vi.stubEnv('DATABASE_URL', '');

    const { GET } = await loadRoute();
    const response = await GET();

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: 'database unavailable' });
  });
});
