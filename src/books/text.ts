export const LONGEST_HEADING: number = 80;

export const LONGEST_TEXT: number = 100_000;

const LINE_ENDS: RegExp = /\r\n?/g;

// What the two halves of a fingerprint start with and are multiplied by, taken from known hashes that spread well.
const SEEDS = { low: 0xdeadbeef, high: 0x41c6ce57 };
const SPREAD = { low: 2654435761, high: 1597334677 };
const MIX = { one: 2246822507, other: 3266489909 };

// Of the upper half only so many bits are kept, so that the whole stays an exact number.
const UPPER_BITS: number = 0x1fffff;
const UPPER: number = 0x100000000;

// Signs without a shape, some of which the database cannot keep.
const UNSEEN: RegExp = /[^\P{Cc}\n\t]/gu;

// A named passage of a card, kept as Markdown.
export interface Text {
  id: string;
  name: string;
  body: string;
}

// Words put in the place of others in a long text, where sending all of it would be too much.
export interface Splice {
  // The fingerprints of all the words it fits. Over any others it would land in a wrong place.
  over: number[];
  // How much stays as it is, at the beginning and at the end.
  from: number;
  rest: number;
  words: string;
}

export interface TextChange {
  id: string;
  name?: string;
  body?: string | Splice;
  removed?: boolean;
}

// The words as they can be kept. Whoever sends them does this first, so that both sides hold the same.
export function toBody(words: string): string {
  return words.replace(LINE_ENDS, '\n').replace(UNSEEN, '');
}

export function splice(body: string, { from, rest, words }: Splice): string {
  return body.slice(0, from) + words + body.slice(body.length - rest);
}

// A number that tells one text from another: the same words always give the same one.
export function fingerprint(words: string): number {
  let low: number = SEEDS.low;
  let high: number = SEEDS.high;

  for (let place: number = 0; place < words.length; place += 1) {
    const code: number = words.charCodeAt(place);

    low = Math.imul(low ^ code, SPREAD.low);
    high = Math.imul(high ^ code, SPREAD.high);
  }

  const lower: number = Math.imul(low ^ (low >>> 16), MIX.one) ^ Math.imul(high ^ (high >>> 13), MIX.other);
  const upper: number = Math.imul(high ^ (high >>> 16), MIX.one) ^ Math.imul(lower ^ (lower >>> 13), MIX.other);

  return UPPER * (upper & UPPER_BITS) + (lower >>> 0);
}
