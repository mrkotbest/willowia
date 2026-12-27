import { createHash, generateKeyPairSync, randomBytes, randomUUID, sign } from 'node:crypto';
import type { KeyObject } from 'node:crypto';
import { once } from 'node:events';
import { createServer } from 'node:http';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { json } from 'node:stream/consumers';
import { log } from '../src/log.ts';

// Everyone with such an address is invited, and nobody else.
export const INVITED: string = '@invited.test';

const HOST: string = '127.0.0.1';
const KEY: string = 'stand-in';
const LIFETIME: number = 300;

interface WorkOS {
  variables: Record<string, string>;
  stop(): Promise<void>;
}

// Stands in for WorkOS on this computer, so that work and tests need no account, network or secret.
// The site has no other way in: it believes this one only because its variables lead here.
export async function startWorkOS(): Promise<WorkOS> {
  const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  let home: string = '/';

  async function answer(request: IncomingMessage, response: ServerResponse): Promise<void> {
    const url = new URL(request.url ?? '/', `http://${HOST}`);

    if (url.pathname === '/user_management/authorize') {
      home = new URL(url.searchParams.get('redirect_uri') ?? '').origin;
      authorize(url.searchParams, response);
    } else if (url.pathname === '/user_management/authenticate') {
      send(response, authenticate(await json(request) as Record<string, string>, privateKey));
    } else if (url.pathname.startsWith('/sso/jwks/')) {
      send(response, { keys: [{ ...publicKey.export({ format: 'jwk' }), kid: KEY, alg: 'RS256', use: 'sig' }] });
    } else if (url.pathname === '/user_management/sessions/logout') {
      redirect(response, home);
    } else {
      response.writeHead(404).end();
    }
  }

  const server = createServer(function handle(request, response): void {
    answer(request, response).catch(function report(error: unknown): void {
      log.error('The stand-in for WorkOS failed', error);
      response.writeHead(500).end();
    });
  });

  server.listen(0, HOST);
  await once(server, 'listening');

  return {
    variables: {
      WORKOS_API_HOSTNAME: HOST,
      WORKOS_API_PORT: String((server.address() as AddressInfo).port),
      WORKOS_API_HTTPS: 'false',
      WORKOS_API_KEY: KEY,
      WORKOS_CLIENT_ID: KEY,
      WORKOS_COOKIE_PASSWORD: randomBytes(32).toString('hex'),
    },
    async stop(): Promise<void> {
      const closed = once(server, 'close');

      server.close();
      server.closeAllConnections();
      await closed;
    },
  };
}

// Asks for an address first, then sends the browser back with a code, or with an error for a stranger.
function authorize(parameters: URLSearchParams, response: ServerResponse): void {
  const address: string | null = parameters.get('address');

  if (address === null) {
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(drawForm(parameters));

    return;
  }

  const back = new URL(parameters.get('redirect_uri') ?? '');

  back.searchParams.set('state', parameters.get('state') ?? '');

  if (address.endsWith(INVITED)) {
    back.searchParams.set('code', address);
  } else {
    back.searchParams.set('error', 'access_denied');
  }

  redirect(response, back.toString());
}

function drawForm(parameters: URLSearchParams): string {
  const hidden: string[] = [];

  for (const name of ['redirect_uri', 'state']) {
    hidden.push(`<input type="hidden" name="${name}" value="${escape(parameters.get(name) ?? '')}">`);
  }

  return `<!doctype html><html lang="en"><title>Stand-in for WorkOS</title>
<form>${hidden.join('')}
<label>Email <input name="address" type="email" required autofocus placeholder="anna${INVITED}"></label>
<button>Continue</button></form></html>`;
}

// The code and the refresh token are the address itself, so nothing has to be remembered between requests.
function authenticate(body: Record<string, string>, key: KeyObject): object {
  const address: string = body.code ?? body.refresh_token ?? '';
  const id: string = `user_${createHash('sha256').update(address).digest('hex').slice(0, 26)}`;
  const now: string = new Date().toISOString();

  return {
    user: {
      object: 'user',
      id,
      email: address,
      email_verified: true,
      first_name: null,
      last_name: null,
      profile_picture_url: null,
      last_sign_in_at: now,
      locale: null,
      created_at: now,
      updated_at: now,
      external_id: null,
      metadata: {},
    },
    access_token: createToken(id, key),
    refresh_token: address,
    authentication_method: 'MagicAuth',
  };
}

function createToken(account: string, key: KeyObject): string {
  const now: number = Math.floor(Date.now() / 1000);
  const claims = { sub: account, sid: `session_${randomUUID()}`, auth_time: now, iat: now, exp: now + LIFETIME };
  const content: string = `${encode({ alg: 'RS256', kid: KEY })}.${encode(claims)}`;

  return `${content}.${sign('sha256', Buffer.from(content), key).toString('base64url')}`;
}

function encode(value: object): string {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

function escape(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
}

function send(response: ServerResponse, body: object): void {
  response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(body));
}

function redirect(response: ServerResponse, address: string): void {
  response.writeHead(302, { Location: address }).end();
}
