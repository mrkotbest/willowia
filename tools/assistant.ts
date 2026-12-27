import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import type { ClientOptions } from '@modelcontextprotocol/client';
import { inject, vi } from 'vitest';
import { DELETE, GET, POST } from '../src/app/mcp/route.ts';
import { describePermission, startWorkOS } from './workos.ts';
import type { WorkOS } from './workos.ts';

export const ENDPOINT: string = 'https://willowia.test/mcp';

const METHODS: Record<string, (request: Request) => Promise<Response>> = { DELETE, GET, POST };
const CURRENT: ClientOptions = { versionNegotiation: { mode: { pin: '2026-07-28' } } };

// Surrounds the endpoint with the database of the tests and the stand-in for WorkOS.
export async function prepareEndpoint(): Promise<WorkOS> {
  const workos = await startWorkOS();

  vi.stubEnv('DATABASE_URL', inject('databaseUrl'));

  for (const [name, value] of Object.entries(workos.variables)) {
    vi.stubEnv(name, value);
  }

  return workos;
}

export function grant(account: string): Record<string, unknown> {
  return describePermission(process.env.WORKOS_AUTHKIT_DOMAIN ?? '', ENDPOINT, account, 'https://assistant.test/client.json');
}

// A test client that calls the endpoint itself, without a network between them.
export async function connectAssistant(token: string, options: ClientOptions = CURRENT): Promise<Client> {
  const client = new Client({ name: 'assistant', version: '1' }, options);

  await client.connect(new StreamableHTTPClientTransport(new URL(ENDPOINT), {
    authProvider: {
      async token(): Promise<string> {
        return Promise.resolve(token);
      },
    },
    fetch: call,
  }));

  return client;
}

export async function call(address: string | URL, options?: RequestInit): Promise<Response> {
  const request = new Request(address, options);
  const answer = METHODS[request.method];

  if (answer === undefined)
    throw new Error(`The endpoint does not know ${request.method}`);

  return answer(request);
}
