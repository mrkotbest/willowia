import { createHash, createSign, generateKeyPairSync, randomBytes, randomUUID } from 'node:crypto';
import type { KeyObject } from 'node:crypto';
import { once } from 'node:events';
import { createServer } from 'node:http';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { json, text } from 'node:stream/consumers';
import { log } from '../src/log.ts';

// Everyone with such an address is invited, and nobody else.
export const INVITED: string = '@invited.test';

// ChatGPT and Claude introduce themselves by such an address too, instead of registering.
export const ASSISTANT: string = 'https://assistant.test/client.json';

const HOST: string = '127.0.0.1';
const KEY: string = 'stand-in';
const LIFETIME: number = 300;

export interface WorkOS {
  variables: Record<string, string>;
  sign(claims: object): string;
  stop(): Promise<void>;
}

// Stands in for WorkOS on this computer, so that work and tests need no account, network or secret.
// The site has no other way in: it believes this one only because its variables lead here.
export async function startWorkOS(): Promise<WorkOS> {
  const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  let address: string = '';
  let home: string = '/';

  async function answer(request: IncomingMessage, response: ServerResponse): Promise<void> {
    const url = new URL(request.url ?? '/', `http://${HOST}`);

    if (url.pathname === '/user_management/authorize') {
      home = new URL(url.searchParams.get('redirect_uri') ?? '').origin;
      authorize(url.searchParams, response);
    } else if (url.pathname === '/user_management/authenticate') {
      send(response, authenticate(await json(request) as Record<string, string>, privateKey));
    } else if (url.pathname.startsWith('/sso/jwks/') || url.pathname === '/oauth2/jwks') {
      send(response, { keys: [{ ...publicKey.export({ format: 'jwk' }), kid: KEY, alg: 'RS256', use: 'sig' }] });
    } else if (url.pathname === '/.well-known/oauth-authorization-server') {
      send(response, describeAuthKit(address));
    } else if (url.pathname === '/oauth2/authorize') {
      authorize(url.searchParams, response);
    } else if (url.pathname === '/oauth2/token') {
      send(response, permit(new URLSearchParams(await text(request)), address, privateKey));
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

  const port: string = String((server.address() as AddressInfo).port);

  address = `http://${HOST}:${port}`;

  return {
    variables: {
      WORKOS_API_HOSTNAME: HOST,
      WORKOS_API_PORT: port,
      WORKOS_API_HTTPS: 'false',
      WORKOS_API_KEY: KEY,
      WORKOS_AUTHKIT_DOMAIN: address,
      WORKOS_CLIENT_ID: KEY,
      WORKOS_COOKIE_PASSWORD: randomBytes(32).toString('hex'),
    },
    sign(claims: object): string {
      return sign(claims, privateKey);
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
  const id: string = identify(address);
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

// The part of WorkOS that assistants are sent to: it tells them where an author lets them in.
function describeAuthKit(address: string): object {
  return {
    issuer: address,
    authorization_endpoint: `${address}/oauth2/authorize`,
    token_endpoint: `${address}/oauth2/token`,
    jwks_uri: `${address}/oauth2/jwks`,
    client_id_metadata_document_supported: true,
    code_challenge_methods_supported: ['S256'],
    grant_types_supported: ['authorization_code', 'refresh_token'],
    response_types_supported: ['code'],
    scopes_supported: ['email', 'offline_access', 'openid', 'profile'],
    token_endpoint_auth_methods_supported: ['none'],
  };
}

function permit(body: URLSearchParams, issuer: string, key: KeyObject): object {
  const address: string = body.get('code') ?? body.get('refresh_token') ?? '';
  const claims = describePermission(issuer, body.get('resource') ?? '', identify(address), body.get('client_id') ?? '');

  return { access_token: sign(claims, key), refresh_token: address, token_type: 'Bearer', expires_in: LIFETIME };
}

// What WorkOS writes into the token of an assistant that an author has let in.
export function describePermission(issuer: string, audience: string, account: string, client: string): Record<string, unknown> {
  const now: number = Math.floor(Date.now() / 1000);

  return { iss: issuer, aud: audience, sub: account, client_id: client, sid: `app_consent_${randomUUID()}`, scope: 'offline_access', jti: randomUUID(), iat: now, exp: now + LIFETIME };
}

function identify(address: string): string {
  return `user_${createHash('sha256').update(address).digest('hex').slice(0, 26)}`;
}

function createToken(account: string, key: KeyObject): string {
  const now: number = Math.floor(Date.now() / 1000);

  return sign({ sub: account, sid: `session_${randomUUID()}`, auth_time: now, iat: now, exp: now + LIFETIME }, key);
}

function sign(claims: object, key: KeyObject): string {
  const content: string = `${encode({ alg: 'RS256', kid: KEY })}.${encode(claims)}`;

  return `${content}.${createSign('sha256').update(content).sign(key, 'base64url')}`;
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
