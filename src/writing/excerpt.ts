import { toLine } from '../books/names.ts';
import { readBody } from './markdown.ts';
import { wordsOf } from './plain-words.ts';

// The most that stands in an excerpt.
const LONGEST_EXCERPT: number = 240;

const HIGH_SURROGATE: RegExp = /[\uD800-\uDBFF]$/;

// The plain words of the beginning of a text on one line. The text may be cut anywhere, so it may not be read at all;
// then its words are shown as they are.
export function excerptOf(body: string): string {
  const document = readBody(body);
  const words: string = toLine(document === null ? body : wordsOf(document));

  return words.slice(0, LONGEST_EXCERPT).replace(HIGH_SURROGATE, '');
}
