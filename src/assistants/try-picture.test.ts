import { randomUUID } from 'node:crypto';
import type { CallToolResult, Client } from '@modelcontextprotocol/client';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { connectAssistant, grant, prepareEndpoint } from '../../tools/assistant.ts';
import type { WorkOS } from '../../tools/workos.ts';
import { getDatabase } from '../database/database.ts';
import { enterAuthor } from '../operations/authors.ts';

const PIXEL: Buffer = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const PHOTO: Buffer = Buffer.from('\0\0\0\x18ftypheic\0\0\0\0', 'latin1');
const MEGABYTE: number = 1024 * 1024;

describe('a picture from a chat', function () {
  const original = globalThis.fetch;
  let workos: WorkOS;
  let assistant: Client;
  let files: Map<string, () => Response>;

  beforeAll(async function () {
    const account: string = `user_${randomUUID()}`;

    workos = await prepareEndpoint();
    await enterAuthor(getDatabase(), account, { browser: 'en' });
    assistant = await connectAssistant(workos.sign(grant(account)));
  });

  afterAll(async function () {
    vi.unstubAllEnvs();
    await workos.stop();
  });

  beforeEach(function () {
    files = new Map();
    vi.spyOn(console, 'info').mockImplementation(function () {});
    vi.stubGlobal('fetch', async function answer(address: string | URL | Request, options?: RequestInit): Promise<Response> {
      const url: string = address instanceof Request ? address.url : String(address);

      if (!url.startsWith('https://files.test/'))
        return original(address, options);

      const response = files.get(url)?.();

      if (response === undefined)
        throw new TypeError('fetch failed');

      const target: string | null = response.headers.get('Location');

      return target !== null && options?.redirect !== 'manual' ? answer(target, options) : response;
    });
  });

  afterEach(function () {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  async function pass(address: string, client: Client = assistant): Promise<CallToolResult> {
    return client.callTool({ name: 'try_picture', arguments: { file: { download_url: address, file_id: 'file_1', mime_type: 'image/png' } } });
  }

  it('is asked for the way ChatGPT passes files', async function () {
    const { tools } = await assistant.listTools();

    expect(tools).toContainEqual(expect.objectContaining({ name: 'try_picture', _meta: { 'openai/fileParams': ['file'] } }));
  });

  it('is fetched and described', async function () {
    files.set('https://files.test/1', function () {
      return new Response(new Uint8Array(PIXEL), { headers: { 'Content-Type': 'image/png' } });
    });

    expect((await pass('https://files.test/1')).structuredContent).toEqual({ outcome: 'arrived', from: 'files.test', status: 200, type: 'image/png', kind: 'png', bytes: PIXEL.length, promised: 'image/png', named: false });
  });

  it('is known by its content when the server does not say what it is', async function () {
    files.set('https://files.test/photo', function () {
      return new Response(new Uint8Array(PHOTO));
    });

    expect((await pass('https://files.test/photo')).structuredContent).toMatchObject({ outcome: 'arrived', type: null, kind: 'heic' });
  });

  it('is told from a page that came in its place', async function () {
    files.set('https://files.test/expired', function () {
      return new Response('<p>This link has expired</p>', { headers: { 'Content-Type': 'text/html' } });
    });

    expect((await pass('https://files.test/expired')).structuredContent).toMatchObject({ outcome: 'not a picture', status: 200, type: 'text/html', kind: null });
  });

  it('is not sought at another address', async function () {
    files.set('https://files.test/moved', function () {
      return new Response(null, { status: 302, headers: { Location: 'https://files.test/1' } });
    });
    files.set('https://files.test/1', function () {
      return new Response(new Uint8Array(PIXEL));
    });

    expect((await pass('https://files.test/moved')).structuredContent).toMatchObject({ outcome: 'refused', status: 302, bytes: 0 });
  });

  it('is given up once it is too large, although nothing announced its size', async function () {
    let sent: number = 0;

    files.set('https://files.test/endless', function () {
      return new Response(new ReadableStream<Uint8Array>({
        pull(controller) {
          sent += 1;

          if (sent > 60)
            controller.close();
          else
            controller.enqueue(new Uint8Array(MEGABYTE));
        },
      }));
    });

    expect((await pass('https://files.test/endless')).structuredContent).toMatchObject({ outcome: 'too large' });
    expect(sent).toBeLessThan(25);
  });

  it('has not arrived when the file is empty', async function () {
    files.set('https://files.test/empty', function () {
      return new Response('', { headers: { 'Content-Type': 'image/png' } });
    });

    expect((await pass('https://files.test/empty')).structuredContent).toMatchObject({ outcome: 'not a picture', bytes: 0 });
  });

  it('that did not come whole is told from one whose server is silent', async function () {
    const logged = vi.spyOn(console, 'error').mockImplementation(function () {});
    let begun: boolean = false;

    files.set('https://files.test/half', function () {
      return new Response(new ReadableStream<Uint8Array>({
        pull(controller) {
          if (begun)
            controller.error(new TypeError('terminated'));
          else
            controller.enqueue(new Uint8Array(PIXEL));

          begun = true;
        },
      }));
    });

    expect((await pass('https://files.test/half')).structuredContent).toMatchObject({ outcome: 'broken off', status: 200, kind: 'png', bytes: PIXEL.length });
    expect(logged).toHaveBeenCalledWith(expect.stringContaining('files.test'), expect.any(TypeError));
  });

  it('that cannot be fetched leaves the reason to the log', async function () {
    const logged = vi.spyOn(console, 'error').mockImplementation(function () {});

    expect((await pass('https://files.test/gone')).structuredContent).toMatchObject({ outcome: 'unreachable', from: 'files.test', status: null });
    expect(logged).toHaveBeenCalledWith(expect.stringContaining('files.test'), expect.any(TypeError));
  });

  it.each([
    ['/mnt/data/drawing.png', null],
    ['https://[', null],
    ['sandbox:/mnt/data/drawing.png', 'sandbox:'],
    ['http://files.test/1', 'http:'],
    ['https://anna:secret@files.test/1', 'https:'],
  ])('that is only named as %s has no usable address', async function (address: string, from: string | null) {
    expect((await pass(address)).structuredContent).toMatchObject({ outcome: 'no usable address', from, bytes: 0 });
  });

  it('leaves one line in the log, without its address', async function () {
    const logged = vi.spyOn(console, 'info').mockImplementation(function () {});

    files.set('https://files.test/1?signature=secret', function () {
      return new Response(new Uint8Array(PIXEL));
    });
    await pass('https://files.test/1?signature=secret');

    expect(logged).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('"from":"files.test"'));
    expect(logged).not.toHaveBeenCalledWith(expect.stringContaining('secret'));
  });

  it('is not taken from a person who has never opened the site', async function () {
    const stranger = await connectAssistant(workos.sign(grant(`user_${randomUUID()}`)));

    expect(await pass('https://files.test/1', stranger)).toMatchObject({ isError: true });
  });
});
