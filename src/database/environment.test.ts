import { describe, expect, it } from 'vitest';
import { requireOwnDatabase } from './environment.ts';

const PREVIEWS: string = 'long-leaf-57301665';
const AUTHOR: string = 'some-other-project';

describe('requireOwnDatabase', function () {
  it.each([
    ['a preview with the database for previews', 'preview', PREVIEWS],
    ['production with another database', 'production', AUTHOR],
    ['work on a computer', undefined, undefined],
  ])('lets through %s', function (_name: string, environment: string | undefined, project: string | undefined) {
    expect(function () {
      requireOwnDatabase({ VERCEL_ENV: environment, NEON_PROJECT_ID: project });
    }).not.toThrow();
  });

  it.each([
    ["a preview with the author's database", 'preview', AUTHOR],
    ['a preview with an unknown database', 'preview', undefined],
    ['production with the database for previews', 'production', PREVIEWS],
    ['production with an unknown database', 'production', undefined],
  ])('refuses %s', function (_name: string, environment: string, project: string | undefined) {
    expect(function () {
      requireOwnDatabase({ VERCEL_ENV: environment, NEON_PROJECT_ID: project });
    }).toThrow('database');
  });
});
