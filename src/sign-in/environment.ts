const REDIRECTIONS: string[] = ['WORKOS_API_HOSTNAME', 'WORKOS_API_PORT', 'WORKOS_API_HTTPS'];
const KEYS: string[] = ['WORKOS_CLIENT_ID', 'WORKOS_API_KEY'];
const SHORTEST_PASSWORD: number = 32;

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
}
