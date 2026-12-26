import { requireOwnDatabase } from '../src/database/environment.ts';

// Every environment variable here is set by Vercel while it builds.
export function migrationUrl(variables: Record<string, string | undefined>): string {
  const environment: string | undefined = variables.VERCEL_ENV;
  const branch: string | undefined = variables.VERCEL_GIT_COMMIT_REF;
  const url: string | undefined = variables.DATABASE_URL_UNPOOLED;

  if (environment !== 'production' && environment !== 'preview') {
    throw new Error(`VERCEL_ENV must be "production" or "preview" to migrate, but it is ${JSON.stringify(environment)}`);
  }

  if (environment === 'production' && branch !== 'main') {
    throw new Error(`Refusing to migrate: only main migrates the production database, not ${JSON.stringify(branch)}`);
  }

  requireOwnDatabase(variables);

  if (url === undefined || url === '') {
    throw new Error('DATABASE_URL_UNPOOLED is not set');
  }

  return url;
}
