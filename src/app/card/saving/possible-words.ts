import { fingerprint } from '../../../books/text.ts';
import type { Splice } from '../../../books/text.ts';

// The words the server may have for a text, when nobody knows which of them it has.
export interface PossibleWords {
  fingerprints: number[];
  // One of them, and how much of its beginning and of its end all of them share.
  words: string;
  start: number;
  end: number;
  // How long the shortest of them are.
  shortest: number;
}

export function onlyWords(words: string): PossibleWords {
  return { fingerprints: [fingerprint(words)], words, start: words.length, end: words.length, shortest: words.length };
}

export function canBe(possible: PossibleWords | undefined, words: string): boolean {
  return possible?.fingerprints.includes(fingerprint(words)) ?? false;
}

export function joinWords(one: PossibleWords, other: PossibleWords): PossibleWords {
  return {
    fingerprints: [...new Set([...one.fingerprints, ...other.fingerprints])],
    words: one.words,
    start: Math.min(one.start, other.start, countStart(one.words, other.words)),
    end: Math.min(one.end, other.end, countEnd(one.words, other.words)),
    shortest: Math.min(one.shortest, other.shortest),
  };
}

// What makes the wanted words out of any of the possible ones.
export function findSplice({ fingerprints, words, start, end, shortest }: PossibleWords, wanted: string): Splice {
  const from: number = Math.min(start, countStart(words, wanted));
  const rest: number = Math.min(end, countEnd(words, wanted), shortest - from, wanted.length - from);

  return { over: fingerprints, from, rest, words: wanted.slice(from, wanted.length - rest) };
}

function countStart(one: string, other: string): number {
  const shortest: number = Math.min(one.length, other.length);
  let count: number = 0;

  while (count < shortest && one[count] === other[count]) {
    count += 1;
  }

  return count;
}

function countEnd(one: string, other: string): number {
  const shortest: number = Math.min(one.length, other.length);
  let count: number = 0;

  while (count < shortest && one[one.length - 1 - count] === other[other.length - 1 - count]) {
    count += 1;
  }

  return count;
}
