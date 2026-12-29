import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, inject, it, vi } from 'vitest';
import { ageRemoved, findSection } from '../../../tools/book-tools.ts';
import { createScratch } from '../../../tools/scratch.ts';
import type { Scratch } from '../../../tools/scratch.ts';
import { connect } from '../../database/database.ts';
import type { Database } from '../../database/database.ts';
import { MIGRATIONS, migrate } from '../../database/migrate.ts';
import { enterAuthor } from '../../operations/authors.ts';
import { addBook } from '../../operations/books.ts';
import { addCard } from '../../operations/cards.ts';
import { listTrash, removeCard } from '../../operations/trash.ts';
import vercel from '../../../vercel.json' with { type: 'json' };

// A fresh module, because the route creates its database connection once and keeps it.
async function loadRoute(): Promise<typeof import('./route.ts')> {
  vi.resetModules();

  return import('./route.ts');
}

describe('GET /purge', function () {
  let scratch: Scratch;
  let database: Database;

  beforeEach(async function () {
    scratch = await createScratch(inject('clusterUrl'));
    await migrate(scratch.url, MIGRATIONS);
    database = connect(scratch.url);
    vi.stubEnv('DATABASE_URL', scratch.url);
  });

  afterEach(async function () {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    await database.destroy();
    await scratch.remove();
  });

  it('takes what has had its time out of the trash, whoever asks, and tells only the log how much that was', async function () {
    const logged = vi.spyOn(console, 'info').mockImplementation(function () {});
    const { id: anna } = await enterAuthor(database, `user_${randomUUID()}`, { browser: 'en' });
    const { id: book } = await addBook(database, anna, 'The Glass Harbour');
    const terms: string = await findSection(database, book, 'Terms');
    const old: string = await addCard(database, anna, book, terms);
    const recent: string = await addCard(database, anna, book, terms);

    await removeCard(database, anna, book, old);
    await removeCard(database, anna, book, recent);
    await ageRemoved(database, 'cards', old, 30 * 24);

    const { GET } = await loadRoute();
    const response = await GET();

    expect(response.status).toBe(204);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(logged).toHaveBeenLastCalledWith('Gone from the trash for good: 1');
    expect(await listTrash(database, anna, book)).toMatchObject([{ id: recent }]);

    await GET();

    expect(logged).toHaveBeenLastCalledWith('Gone from the trash for good: 0');
  });

  it('answers 500 without detail when the database fails, and logs why', async function () {
    const logged = vi.spyOn(console, 'error').mockImplementation(function () {});

    vi.stubEnv('DATABASE_URL', 'postgres://postgres:secret@127.0.0.1:1/willowia');

    const { GET } = await loadRoute();
    const response = await GET();

    expect(response.status).toBe(500);
    expect(await response.text()).toBe('');
    expect(logged).toHaveBeenCalledWith('The trash was not purged', expect.any(Error));
  });

  it('is asked for once a day by Vercel', function () {
    expect(vercel.crons).toEqual([{ path: '/purge', schedule: expect.stringMatching(/^\d+ \d+ \* \* \*$/) as unknown }]);
  });
});
