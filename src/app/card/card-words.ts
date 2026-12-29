import { toLine } from '../../books/names.ts';
import { wordsOf } from '../../writing/plain-words.ts';
import type { Draft, DraftText } from './saving/draft.ts';

// The texts that have something to read.
export function filledTexts({ texts }: Draft): DraftText[] {
  return texts.filter(function isFilled(text): boolean {
    return !text.removed && wordsInText(text) !== '';
  });
}

// A card as plain text, as it stands on the page: the name, the summary, then each text under its heading.
export function cardWords(draft: Draft): string {
  const texts: string[] = filledTexts(draft).map(function join(text): string {
    return [toLine(text.name), wordsInText(text)].filter(Boolean).join('\n');
  });

  return [toLine(draft.name), toLine(draft.summary), ...texts].filter(Boolean).join('\n\n');
}

// The words of a text without the signs of bold and italic; the body itself where it could not be read.
function wordsInText({ body, written }: DraftText): string {
  return (written === null ? body : wordsOf(written)).trim();
}
