import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import type { ClientOptions } from '@modelcontextprotocol/client';
import { DELETE, GET, POST } from '../src/app/mcp/route.ts';

export const ENDPOINT: string = 'https://willowia.test/mcp';

const METHODS: Record<string, (request: Request) => Promise<Response>> = { DELETE, GET, POST };
const CURRENT: ClientOptions = { versionNegotiation: { mode: { pin: '2026-07-28' } } };
const LIFETIME: number = 300;

// What AuthKit writes into the token of an assistant that an author let in.
export function grant(account: string): Record<string, unknown> {
  return {
    iss: process.env.WORKOS_AUTHKIT_DOMAIN,
    aud: ENDPOINT,
    sub: account,
    client_id: 'https://assistant.test/client.json',
    exp: Math.floor(Date.now() / 1000) + LIFETIME,
  };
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
