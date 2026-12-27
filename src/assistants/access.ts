import { getOAuthProtectedResourceMetadataUrl, OAuthError, OAuthErrorCode, requireBearerAuth } from '@modelcontextprotocol/server';
import type { AuthInfo } from '@modelcontextprotocol/server';
import { createRemoteJWKSet, errors, jwtVerify } from 'jose';
import type { JWTPayload } from 'jose';
import { log } from '../log.ts';
import { requireIssuer } from '../sign-in/environment.ts';

// These say that WorkOS did not hand over its keys, not that something is wrong with a token.
const OUTAGES: string[] = ['ERR_JOSE_GENERIC', 'ERR_JWKS_INVALID', 'ERR_JWKS_TIMEOUT'];

let keys: ReturnType<typeof createRemoteJWKSet> | undefined;

// Lets an assistant in by the permission its author gave it at WorkOS, or answers where to ask for one.
export async function admit(request: Request): Promise<AuthInfo | Response> {
  const issuer: string = requireIssuer(process.env);
  const resource = locate(request);

  async function verifyAccessToken(token: string): Promise<AuthInfo> {
    const payload = await verify(token, issuer, resource.href);

    return { token, clientId: String(payload.client_id), scopes: [], expiresAt: payload.exp, extra: { account: payload.sub } };
  }

  return requireBearerAuth({ verifier: { verifyAccessToken }, resourceMetadataUrl: getOAuthProtectedResourceMetadataUrl(resource) })(request);
}

// Tells an assistant that has only the address where its author can let it in.
export function describeAccess(request: Request): object {
  return {
    resource: locate(request).href,
    resource_name: 'Willowia',
    authorization_servers: [requireIssuer(process.env)],
    bearer_methods_supported: ['header'],
    // A permission lasts for minutes, and an assistant that does not ask for this cannot renew it.
    scopes_supported: ['offline_access'],
  };
}

// Every preview has an address of its own, and a permission holds for the one it was given at.
function locate(request: Request): URL {
  return new URL('/mcp', request.url);
}

// WorkOS signs the sessions of the site with the same key, so the signature alone lets nobody in:
// the issuer and the audience tell a permission for this address from everything else.
async function verify(token: string, issuer: string, audience: string): Promise<JWTPayload> {
  try {
    keys ??= createRemoteJWKSet(new URL('/oauth2/jwks', issuer));

    const { payload } = await jwtVerify(token, keys, { issuer, audience, requiredClaims: ['sub', 'exp'] });

    // WorkOS also gives tokens to agents with an identity of their own, and only this claim tells them from people.
    if (payload.sub_profile !== undefined && payload.sub_profile !== 'user')
      throw new errors.JWTInvalid('Only a person has books');

    return payload;
  } catch (error) {
    if (!(error instanceof errors.JOSEError) || OUTAGES.includes(error.code)) {
      log.error('The permission of an assistant could not be checked', error);
      throw error;
    }

    log.info(`An assistant was turned away: ${error.message}`);
    throw new OAuthError(OAuthErrorCode.InvalidToken, 'This permission is not valid for Willowia');
  }
}
