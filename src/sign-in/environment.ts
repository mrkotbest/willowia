const REDIRECTIONS: string[] = ['WORKOS_API_HOSTNAME', 'WORKOS_API_PORT', 'WORKOS_API_HTTPS'];

// Whoever answers in place of WorkOS decides who is signed in, so online nobody may.
export function requireRealWorkOS(variables: Record<string, string | undefined>): void {
  if (variables.VERCEL_ENV === undefined)
    return;

  for (const name of REDIRECTIONS) {
    if (variables[name] !== undefined)
      throw new Error(`${name} leads away from WorkOS and may only be set on a computer`);
  }
}
