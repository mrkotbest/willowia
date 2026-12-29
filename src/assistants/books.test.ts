import { randomUUID } from 'node:crypto';
import type { CallToolResult, Client } from '@modelcontextprotocol/client';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, inject, it, vi } from 'vitest';
import { connectAssistant, grant, prepareEndpoint } from '../../tools/assistant.ts';
import { findSection } from '../../tools/book-tools.ts';
import type { WorkOS } from '../../tools/workos.ts';
import { connect } from '../database/database.ts';
import type { Database } from '../database/database.ts';
import { enterAuthor } from '../operations/authors.ts';
import { addBook, listBooks } from '../operations/books.ts';
import { removeBook, removeSection } from '../operations/trash.ts';

describe('an assistant', function () {
  let workos: WorkOS;
  let database: Database;
  let anna: string;
  let assistant: Client;

  beforeAll(async function () {
    workos = await prepareEndpoint();
    database = connect(inject('databaseUrl'));
  });

  afterEach(function () {
    vi.restoreAllMocks();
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

  it('lists the books of its author, by name and identifier, the one changed last first', async function () {
    const first = await addBook(database, anna, 'The Glass Harbour');
    const second = await addBook(database, anna, 'Winter Post');
    const books = [{ id: second.id, name: 'Winter Post' }, { id: first.id, name: 'The Glass Harbour' }];
    const { structuredContent, content } = await use('list_books');

    expect(structuredContent).toEqual({ books });
    // An older client reads the same answer as text.
    expect(content).toEqual([{ type: 'text', text: JSON.stringify({ books }) }]);
  });

  it('adds a book for its author and reads it, with sections in the language of the author', async function () {
    const { structuredContent } = await use('add_book', { name: 'Зимняя почта' });
    const [book] = await listBooks(database, anna);

    expect(book).toMatchObject({ id: expect.any(String) as string, name: 'Зимняя почта' });
    expect(structuredContent).toEqual({ id: book?.id, name: 'Зимняя почта' });
    expect((await use('read_book', { id: book?.id })).structuredContent).toEqual({
      id: book?.id,
      name: 'Зимняя почта',
      sections: [
        { id: expect.any(String) as string, name: 'Персонажи', mark: 'characters' },
        { id: expect.any(String) as string, name: 'Сюжет', mark: 'plot' },
        { id: expect.any(String) as string, name: 'Термины', mark: null },
        { id: expect.any(String) as string, name: 'Заметки', mark: null },
      ],
    });
  });

  it('gives each book it adds the next drawing in turn', async function () {
    await use('add_book', { name: 'The Glass Harbour' });
    await use('add_book', { name: 'Winter Post' });

    expect((await listBooks(database, anna)).map(function pick({ name, drawing }) {
      return { name, drawing };
    })).toEqual([{ name: 'Winter Post', drawing: 'river' }, { name: 'The Glass Harbour', drawing: 'willow' }]);
  });

  it('is told which tools for books only read, and that none of them deletes or leaves Willowia', async function () {
    const { tools } = await assistant.listTools();
    const forBooks = tools.filter(function handlesBooks({ name }) {
      return /_books?$/.test(name);
    });

    expect(forBooks.map(function hint({ name, title, annotations }) {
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

  it('sees neither a deleted book nor a deleted section', async function () {
    const kept = await addBook(database, anna, 'The Glass Harbour');
    const deleted = await addBook(database, anna, 'Winter Post');

    await removeBook(database, anna, deleted.id);
    await removeSection(database, anna, kept.id, await findSection(database, kept.id, 'Термины'));

    expect((await use('list_books')).structuredContent).toEqual({ books: [{ id: kept.id, name: 'The Glass Harbour' }] });
    expect(await use('read_book', { id: deleted.id })).toMatchObject({ isError: true });
    expect((await use('read_book', { id: kept.id })).structuredContent).toMatchObject({ sections: [{ name: 'Персонажи' }, { name: 'Сюжет' }, { name: 'Заметки' }] });
  });

  it('is told what a usable name is when it gives another one', async function () {
    expect(await use('add_book', { name: '  ' })).toMatchObject({ isError: true, content: [{ text: expect.stringContaining('one to 120 characters') as string }] });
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
  });

  it('of a person who has never signed in on the site is told to send them there', async function () {
    const early = await connectAssistant(workos.sign(grant(`user_${randomUUID()}`)));

    expect(await early.callTool({ name: 'list_books' })).toMatchObject({ isError: true, content: [{ text: expect.stringContaining('sign in on the site once') as string }] });
  });
});
