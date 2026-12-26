// The Neon project that holds only databases for previews; docs/setup.md says where its ID is found.
const PREVIEWS: string = 'long-leaf-57301665';

// One wrong tick in a console could hand a preview the password of the author's database, so every connection checks.
export function requireOwnDatabase(variables: Record<string, string | undefined>): void {
  const environment: string | undefined = variables.VERCEL_ENV;
  const project: string | undefined = variables.NEON_PROJECT_ID;

  if (environment === 'preview' && project !== PREVIEWS) {
    throw new Error(`A preview may only use the database for previews, not ${JSON.stringify(project)}`);
  }

  if (environment === 'production' && (project === undefined || project === '' || project === PREVIEWS)) {
    throw new Error(`Production needs the author's database, not ${JSON.stringify(project)}`);
  }
}
