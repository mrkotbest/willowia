import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { ClientOptions } from '@modelcontextprotocol/client';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { call, connectAssistant, ENDPOINT, grant, prepareEndpoint } from '../../../tools/assistant.ts';
import { startWorkOS } from '../../../tools/workos.ts';
import type { WorkOS } from '../../../tools/workos.ts';
import { getDatabase } from '../../database/database.ts';
import { enterAuthor } from '../../operations/authors.ts';
import { GET as describeAccess } from '../.well-known/oauth-protected-resource/mcp/route.ts';

const VERSIONS: [string, ClientOptions][] = [
  ['2026-07-28', { versionNegotiation: { mode: { pin: '2026-07-28' } } }],
  ['2025-11-25', { supportedProtocolVersions: ['2025-11-25'] }],
  ['2025-06-18', { supportedProtocolVersions: ['2025-06-18'] }],
  ['2025-03-26', { supportedProtocolVersions: ['2025-03-26'] }],
];

// Everything signed with the right key that is still no permission to reach a book.
const FOREIGN: [string, Record<string, unknown>][] = [
  ['of the site itself', { iss: 'https://api.workos.com/user_management/stand-in', aud: undefined, sid: 'session_1' }],
  ['for another address', { aud: 'https://willowia.test' }],
  ['for no address', { aud: undefined }],
  ['from another issuer', { iss: 'https://other.authkit.app' }],
  ['that has run out', { exp: 1 }],
  ['that never runs out', { exp: undefined }],
  ['of nobody', { sub: undefined }],
  ['of an agent', { sub_profile: 'ai_agent' }],
  ['of somebody WorkOS has not told us of', { sub_profile: 'anything' }],
];

const LIST: string = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' });
const CHALLENGE: string = 'resource_metadata="https://willowia.test/.well-known/oauth-protected-resource/mcp"';

describe('the endpoint for assistants', function () {
  let workos: WorkOS;

  beforeAll(async function () {
    workos = await prepareEndpoint();
  });

  afterEach(function () {
    vi.restoreAllMocks();
  });

  afterAll(async function () {
    vi.unstubAllEnvs();
    await workos.stop();
  });

  it.each(VERSIONS)('serves a client that speaks %s', async function (version: string, options: ClientOptions) {
    const account: string = `user_${randomUUID()}`;

    await enterAuthor(getDatabase(), account, { browser: 'en' });

    const assistant = await connectAssistant(workos.sign(grant(account)), options);
    const { tools } = await assistant.listTools();
    const { content } = await assistant.callTool({ name: 'add_book', arguments: { name: 'Winter Post' } });

    expect(assistant.getNegotiatedProtocolVersion()).toBe(version);
    expect(tools).toContainEqual(expect.objectContaining({ name: 'add_book' }));
    expect(content).toEqual([{ type: 'text', text: expect.stringContaining('"name":"Winter Post"') as string }]);
  });

  async function ask(token?: string, method: string = 'POST', origin?: string): Promise<Response> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json', 'Accept': 'application/json, text/event-stream' };

    if (origin !== undefined)
      headers.Origin = origin;

    if (token !== undefined)
      headers.Authorization = `Bearer ${token}`;

    return call(ENDPOINT, { method, headers, body: method === 'POST' ? LIST : undefined });
  }

  it.each(['POST', 'GET', 'DELETE'])('sends a %s without a token to the login', async function (method: string) {
    const response = await ask(undefined, method);

    expect(response.status).toBe(401);
    expect(response.headers.get('WWW-Authenticate')).toContain(CHALLENGE);
  });

  it('says where to ask for a permission, and for one that can be renewed', async function () {
    const response = describeAccess(new Request('https://willowia.test/.well-known/oauth-protected-resource/mcp'));

    expect(await response.json()).toEqual({
      resource: ENDPOINT,
      resource_name: 'Willowia',
      authorization_servers: [workos.variables.WORKOS_AUTHKIT_DOMAIN],
      bearer_methods_supported: ['header'],
      scopes_supported: ['offline_access'],
    });
  });

  it.each(FOREIGN)('refuses a token %s', async function (_name: string, claims) {
    const account: string = `user_${randomUUID()}`;

    expect((await ask(workos.sign(grant(account)))).status).toBe(200);

    const response = await ask(workos.sign({ ...grant(account), ...claims }));

    expect(response.status).toBe(401);
    expect(response.headers.get('WWW-Authenticate')).toContain(CHALLENGE);
  });

  it('serves a token that says it is of a person', async function () {
    expect((await ask(workos.sign({ ...grant(`user_${randomUUID()}`), sub_profile: 'user' }))).status).toBe(200);
  });

  it('refuses a token signed by somebody else, and logs it', async function () {
    const logged = vi.spyOn(console, 'info').mockImplementation(function () {});
    const stranger = await startWorkOS();
    const token: string = stranger.sign(grant(`user_${randomUUID()}`));

    await stranger.stop();

    expect((await ask(token)).status).toBe(401);
    expect((await ask('not a token')).status).toBe(401);
    expect(logged).toHaveBeenCalledTimes(2);
    expect(logged).toHaveBeenCalledWith(expect.stringContaining('An assistant was turned away'));
  });

  // Asks an endpoint that gets no keys from that address.
  async function askWithoutKeys(address: string): Promise<Response> {
    // A fresh module, because the endpoint keeps the keys it has once been given.
    vi.resetModules();
    vi.stubEnv('WORKOS_AUTHKIT_DOMAIN', address);

    try {
      const { POST } = await import('./route.ts');
      const headers = { Authorization: `Bearer ${workos.sign(grant(`user_${randomUUID()}`))}` };

      return await POST(new Request(ENDPOINT, { method: 'POST', headers, body: LIST }));
    } finally {
      vi.stubEnv('WORKOS_AUTHKIT_DOMAIN', workos.variables.WORKOS_AUTHKIT_DOMAIN);
    }
  }

  it('does not blame the token when WorkOS cannot be reached', async function () {
    const logged = vi.spyOn(console, 'error').mockImplementation(function () {});
    const silent = await startWorkOS();

    await silent.stop();

    expect((await askWithoutKeys(silent.variables.WORKOS_AUTHKIT_DOMAIN ?? '')).status).toBe(500);
    expect(logged).toHaveBeenCalledWith('The permission of an assistant could not be checked', expect.any(Error));
  });

  it.each([[500, 'out of order'], [200, 'no keys at all'], [200, '{}']])('does not blame the token when WorkOS answers %i with %j instead of its keys', async function (status: number, body: string) {
    const logged = vi.spyOn(console, 'error').mockImplementation(function () {});
    const broken = createServer(function answer(_request, response): void {
      response.writeHead(status, { 'Content-Type': 'application/json' }).end(body);
    });

    broken.listen(0, '127.0.0.1');
    await once(broken, 'listening');

    try {
      expect((await askWithoutKeys(`http://127.0.0.1:${(broken.address() as AddressInfo).port}`)).status).toBe(500);
      expect(logged).toHaveBeenCalledWith('The permission of an assistant could not be checked', expect.any(Error));
    } finally {
      broken.close();
      broken.closeAllConnections();
    }
  });

  it.each(['https://willowia.test', 'https://chatgpt.com', 'https://claude.ai', 'https://claude.com'])('serves requests that name %s as their origin', async function (origin: string) {
    expect((await ask(workos.sign(grant(`user_${randomUUID()}`)), 'POST', origin)).status).toBe(200);
  });

  it('refuses a page of another site, and logs which', async function () {
    const logged = vi.spyOn(console, 'info').mockImplementation(function () {});

    expect((await ask(workos.sign(grant(`user_${randomUUID()}`)), 'POST', 'https://elsewhere.test')).status).toBe(403);
    expect(logged).toHaveBeenCalledWith(expect.stringContaining('https://elsewhere.test'));
  });
});
