import { randomUUID } from 'node:crypto';
import type { CallToolResult, Client } from '@modelcontextprotocol/client';
import { afterAll, beforeAll, beforeEach, describe, expect, inject, it, vi } from 'vitest';
import { connectAssistant, grant } from '../../tools/assistant.ts';
import { startWorkOS } from '../../tools/workos.ts';
import { connect } from '../database/database.ts';
import type { Database } from '../database/database.ts';
import { enterAuthor } from '../operations/authors.ts';
import { addBook, listBooks } from '../operations/books.ts';

describe('an assistant', function () {
  let workos: Awaited<ReturnType<typeof startWorkOS>>;
  let database: Database;
  let anna: string;
  let assistant: Client;

  beforeAll(async function () {
    workos = await startWorkOS();
    database = connect(inject('databaseUrl'));
    vi.stubEnv('DATABASE_URL', inject('databaseUrl'));

    for (const [name, value] of Object.entries(workos.variables)) {
      vi.stubEnv(name, value);
    }
  });

  afterAll(async function () {
    vi.unstubAllEnvs();
    await database.destroy();
    await workos.stop();
  });

  beforeEach(async function () {
    const account: string = `user_${randomUUID()}`;
    const author = await enterAuthor(database, account, { browser: 'ru' });

    anna = author.id;
    assistant = await connectAssistant(workos.sign(grant(account)));
  });

  async function use(name: string, parameters: Record<string, unknown> = {}): Promise<CallToolResult> {
    return assistant.callTool({ name, arguments: parameters });
  }

  it('lists the books of its author, by name and identifier', async function () {
    const first = await addBook(database, anna, 'The Glass Harbour');
    const second = await addBook(database, anna, 'Winter Post');
    const books = [{ id: first.id, name: 'The Glass Harbour' }, { id: second.id, name: 'Winter Post' }];
    const { structuredContent, content } = await use('list_books');

    expect(structuredContent).toEqual({ books });
    // An older client reads the same answer as text.
    expect(content).toEqual([{ type: 'text', text: JSON.stringify({ books }) }]);
  });

  it('adds a book for its author and reads it, with sections in the language of the author', async function () {
    const { structuredContent } = await use('add_book', { name: 'Зимняя почта' });
    const [book] = await listBooks(database, anna);

    expect(book).toEqual({ id: expect.any(String) as string, name: 'Зимняя почта' });
    expect(structuredContent).toEqual(book);
    expect((await use('read_book', { id: book?.id })).structuredContent).toMatchObject({
      id: book?.id,
      name: 'Зимняя почта',
      sections: [
        { name: 'Персонажи', mark: 'characters' },
        { name: 'Сюжет', mark: 'plot' },
        { name: 'Мир', mark: null },
        { name: 'Термины', mark: null },
        { name: 'Заметки', mark: null },
      ],
    });
  });

  it('is told which tools only read, and that none of these deletes or leaves Willowia', async function () {
    const { tools } = await assistant.listTools();

    expect(tools.map(function describe({ name, title, annotations }) {
      return { name, title, ...annotations };
    })).toEqual([
      { name: 'list_books', title: 'List books', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      { name: 'read_book', title: 'Read a book', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      { name: 'add_book', title: 'Add a book', readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    ]);
  });

  it('gets the same answer for the book of another author as for a missing one', async function () {
    const boris = await enterAuthor(database, `user_${randomUUID()}`, { browser: 'en' });
    const { id } = await addBook(database, boris.id, 'The Glass Harbour');
    const foreign = await use('read_book', { id });

    expect(foreign).toMatchObject({ isError: true, content: [{ type: 'text', text: 'There is no such book among the books of this author' }] });
    expect(foreign).toEqual(await use('read_book', { id: randomUUID() }));
    expect(foreign).toEqual(await use('read_book', { id: 'The Glass Harbour' }));
    expect((await use('list_books')).structuredContent).toEqual({ books: [] });
  });

  it('is told what a usable name is when it gives another one', async function () {
    expect(await use('add_book', { name: '  ' })).toMatchObject({ isError: true, content: [{ text: expect.stringContaining('one to 200 characters') as string }] });
    expect(await listBooks(database, anna)).toEqual([]);
  });

  it('learns of a fault of Willowia only that there was one', async function () {
    const logged = vi.spyOn(console, 'error').mockImplementation(function () {});

    // Fresh modules, because the endpoint keeps the connection it has once opened.
    vi.resetModules();
    vi.stubEnv('DATABASE_URL', 'postgres://postgres:secret@127.0.0.1:1/willowia');

    const fresh = await import('../../tools/assistant.ts');
    const early = await fresh.connectAssistant(workos.sign(grant(`user_${randomUUID()}`)));
    const result = await early.callTool({ name: 'list_books' });

    vi.stubEnv('DATABASE_URL', inject('databaseUrl'));

    expect(result).toMatchObject({ isError: true, content: [{ text: expect.stringContaining('failed on its own side') as string }] });
    expect(JSON.stringify(result)).not.toContain('127.0.0.1');
    expect(logged).toHaveBeenCalledWith('An assistant could not be served', expect.any(Error));
    logged.mockRestore();
  });

  it('of a person who has never opened the site is told to send them there', async function () {
    const early = await connectAssistant(workos.sign(grant(`user_${randomUUID()}`)));

    expect(await early.callTool({ name: 'list_books' })).toMatchObject({ isError: true, content: [{ text: expect.stringContaining('sign in on the site once') as string }] });
  });
});
