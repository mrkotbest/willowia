import { describe, expect, test } from 'vitest';
import { excerptOf } from './excerpt.ts';
import { readBody } from './markdown.ts';
import { wordsOf } from './plain-words.ts';

// The most an excerpt may hold.
const LONGEST: number = 240;

function wordsOfBody(body: string): string {
  return wordsOf(readBody(body)!);
}

const WORDS: [string, string, string][] = [
  ['a paragraph', 'Anna walked.', 'Anna walked.'],
  ['bold and italic without their signs', 'Anna is **tall** and *quiet*', 'Anna is tall and quiet'],
  ['paragraphs apart by an empty line', 'Anna.\n\nMark.\n\nLena.', 'Anna.\n\nMark.\n\nLena.'],
  ['a break inside a paragraph', 'Anna\nMark', 'Anna\nMark'],
  ['a bulleted list', '- Anna\n- Mark', '- Anna\n- Mark'],
  ['a numbered list from its number', '3. Anna\n4. Mark', '3. Anna\n4. Mark'],
  ['a list after a paragraph', 'Who:\n\n- Anna\n- Mark', 'Who:\n\n- Anna\n- Mark'],
  ['a nested list indented', '- Anna\n  - Mark\n- Lena', '- Anna\n  - Mark\n- Lena'],
  ['a nested numbered list indented', '1. Anna\n   1. Mark', '1. Anna\n   1. Mark'],
  ['a break in an item', '- Anna\n  walked', '- Anna\n  walked'],
  ['two paragraphs in an item', '- Anna\n\n  walked', '- Anna\n\n  walked'],
  ['what the editor cannot hold as it was typed', '# Anna\n\n> Mark', '# Anna\n\n> Mark'],
];

describe('the plain words of a text', function plain(): void {
  test.each(WORDS)('%s', function words(_: string, body: string, expected: string): void {
    expect(wordsOfBody(body)).toBe(expected);
  });

  test('nothing but words for an empty text', function empty(): void {
    expect(wordsOfBody('')).toBe('');
  });
});

describe('the excerpt of a text', function excerpt(): void {
  test('is the words on one line', function line(): void {
    expect(excerptOf('**Anna** walked\n\n- to\n- the lighthouse')).toBe('Anna walked - to - the lighthouse');
  });

  test('is at most as long as it may be', function long(): void {
    expect(excerptOf('word '.repeat(500)).length).toBeLessThanOrEqual(LONGEST);
  });

  test('does not end in half of a pair', function pair(): void {
    const cut: string = excerptOf(`${'a'.repeat(LONGEST - 1)}😀`);

    expect(cut).toBe('a'.repeat(LONGEST - 1));
  });

  test('of a text cut in the middle of its signs falls back to what can be made of it', function cutText(): void {
    expect(excerptOf('Anna **walked to the *light')).toContain('Anna');
    expect(excerptOf('- [x] Anna wal')).toContain('Anna wal');
  });

  test('of a text that cannot be read is its raw words', function unreadable(): void {
    expect(excerptOf('>'.repeat(3000))).toBe('>'.repeat(LONGEST));
  });
});
