import { describe, expect, it } from 'vitest';
import { migrationUrl } from './target.ts';

const PREVIEWS: string = 'long-leaf-57301665';
const AUTHOR: string = 'some-other-project';

describe('migrationUrl', function () {
  it('migrates production from main', function () {
    const url: string = migrationUrl({
      VERCEL_ENV: 'production',
      NEON_PROJECT_ID: AUTHOR,
      VERCEL_GIT_COMMIT_REF: 'main',
      DATABASE_URL_UNPOOLED: 'postgres://production',
    });

    expect(url).toBe('postgres://production');
  });

  it('refuses to migrate production from another branch', function () {
    const variables = {
      VERCEL_ENV: 'production',
      NEON_PROJECT_ID: AUTHOR,
      VERCEL_GIT_COMMIT_REF: 'ticket-4',
      DATABASE_URL_UNPOOLED: 'postgres://production',
    };

    expect(function () {
      migrationUrl(variables);
    }).toThrow('only main migrates the production database');
  });

  it('refuses to migrate production when the branch is unknown', function () {
    const variables = { VERCEL_ENV: 'production', NEON_PROJECT_ID: AUTHOR, DATABASE_URL_UNPOOLED: 'postgres://production' };

    expect(function () {
      migrationUrl(variables);
    }).toThrow('only main migrates the production database');
  });

  it('migrates the database of a preview from any branch', function () {
    const url: string = migrationUrl({
      VERCEL_ENV: 'preview',
      NEON_PROJECT_ID: PREVIEWS,
      VERCEL_GIT_COMMIT_REF: 'ticket-4',
      DATABASE_URL_UNPOOLED: 'postgres://preview',
    });

    expect(url).toBe('postgres://preview');
  });

  it("refuses to migrate the author's database for a preview", function () {
    const variables = { VERCEL_ENV: 'preview', NEON_PROJECT_ID: AUTHOR, DATABASE_URL_UNPOOLED: 'postgres://production' };

    expect(function () {
      migrationUrl(variables);
    }).toThrow('only use the database for previews');
  });

  it('refuses to migrate outside Vercel', function () {
    const variables = { DATABASE_URL_UNPOOLED: 'postgres://production' };

    expect(function () {
      migrationUrl(variables);
    }).toThrow('VERCEL_ENV');
  });

  it('refuses to migrate an environment it does not know', function () {
    const variables = { VERCEL_ENV: 'development', DATABASE_URL_UNPOOLED: 'postgres://local' };

    expect(function () {
      migrationUrl(variables);
    }).toThrow('"development"');
  });

  it('refuses to migrate without a connection string', function () {
    const variables = { VERCEL_ENV: 'preview', NEON_PROJECT_ID: PREVIEWS, VERCEL_GIT_COMMIT_REF: 'ticket-4' };

    expect(function () {
      migrationUrl(variables);
    }).toThrow('DATABASE_URL_UNPOOLED');
  });
});
