const REDIRECTIONS: string[] = ['WORKOS_API_HOSTNAME', 'WORKOS_API_PORT', 'WORKOS_API_HTTPS'];
const KEYS: string[] = ['WORKOS_CLIENT_ID', 'WORKOS_API_KEY'];
const SHORTEST_PASSWORD: number = 32;
const AUTHKIT: RegExp = /^https:\/\/[a-z0-9-]+\.authkit\.app$/;

// Whoever answers in place of WorkOS decides who is signed in, so online nobody may.
// Without the keys every page fails, so a build without them must not replace a working site.
export function requireWorkOS(variables: Record<string, string | undefined>): void {
  if (variables.VERCEL_ENV === undefined)
    return;

  for (const name of REDIRECTIONS) {
    if (variables[name] !== undefined)
      throw new Error(`${name} leads away from WorkOS and may only be set on a computer`);
  }

  for (const name of KEYS) {
    if (variables[name] === undefined || variables[name] === '')
      throw new Error(`${name} is not set, see docs/setup.md`);
  }

  if ((variables.WORKOS_COOKIE_PASSWORD ?? '').length < SHORTEST_PASSWORD)
    throw new Error(`WORKOS_COOKIE_PASSWORD needs at least ${SHORTEST_PASSWORD} characters, see docs/setup.md`);

  if (!AUTHKIT.test(variables.WORKOS_AUTHKIT_DOMAIN ?? ''))
    throw new Error('WORKOS_AUTHKIT_DOMAIN has to look like https://example.authkit.app, see docs/setup.md');
}

// The address under which WorkOS signs what an author allows an assistant.
export function requireIssuer(variables: Record<string, string | undefined>): string {
  requireWorkOS(variables);

  const issuer: string = variables.WORKOS_AUTHKIT_DOMAIN ?? '';

  if (issuer === '')
    throw new Error('WORKOS_AUTHKIT_DOMAIN is not set, see docs/setup.md');

  return issuer;
}
