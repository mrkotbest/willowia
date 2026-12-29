export const LONGEST_NAME: number = 120;

const LOCALE: string = 'ru';

const GAPS: RegExp = /[\s\p{Cc}]+/gu;

// A name is one line, though a pasted one may bring tabs and line breaks along.
export function toLine(words: string): string {
  return words.replace(GAPS, ' ').trim();
}

// Names are alike in the language of the author, whatever the case of their letters.
export function isSameName(one: string, other: string): boolean {
  return one.toLocaleLowerCase(LOCALE) === other.toLocaleLowerCase(LOCALE);
}
