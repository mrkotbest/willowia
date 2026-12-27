import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { LANGUAGES } from '../settings/language.ts';

// The compiler sees a missing text only in a file that states its type, so the catalogues are compared as well.
test('every interface text exists in every language', async function run(): Promise<void> {
  const [first, ...others] = await Promise.all(LANGUAGES.map(listTexts));

  expect(first).not.toEqual([]);

  for (const other of others) {
    expect(other).toEqual(first);
  }
});

async function listTexts(language: string): Promise<string[]> {
  const folder: string = join(import.meta.dirname, language);
  const found: string[] = [];

  for (const file of await readdir(folder)) {
    const content: unknown = await import(`./${language}/${file.replace('.ts', '')}.ts`);

    collect(content, file, found);
  }

  return found.sort();
}

function collect(value: unknown, path: string, found: string[]): void {
  if (typeof value !== 'object' || value === null) {
    expect(value, path).not.toBe('');
    found.push(path);

    return;
  }

  for (const [name, inner] of Object.entries(value)) {
    collect(inner, `${path} ${name}`, found);
  }
}
