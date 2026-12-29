import type { Card } from '../../../books/card.ts';
import type { Text } from '../../../books/text.ts';
import type { Written } from '../../../writing/written.ts';

// A text together with what the server has read from its words.
export interface OpenText extends Text {
  written: Written | null;
}

// A card as the server gives it to a page.
export interface OpenCard extends Omit<Card, 'texts'> {
  texts: OpenText[];
}

export interface DraftText extends OpenText {
  // A removed text stays here with its words and its place, so that it can come back.
  removed: boolean;
}

// A card as it stands on the page, or as the server is known to have it.
export interface Draft extends Omit<Card, 'texts'> {
  texts: DraftText[];
}

// What the author changes at once, on the card itself and on one of its texts.
export type CardEdit = Partial<Pick<Draft, 'name' | 'summary'>>;
export type TextEdit = Partial<Pick<DraftText, 'name' | 'body' | 'written' | 'removed'>>;

export function toDraft(card: OpenCard): Draft {
  return { ...card, texts: card.texts.map(show) };
}

// The server names only the texts that are on the card. One that it no longer names was removed, here or in another window.
export function withRemoved(before: Draft, card: OpenCard): Draft {
  const now = toDraft(card);
  const { texts } = now;

  for (const [place, text] of before.texts.entries()) {
    if (findText(now, text.id) !== undefined)
      continue;

    const neighbour: string | undefined = before.texts[place - 1]?.id;
    const at: number = texts.findIndex(function isNeighbour({ id }): boolean {
      return id === neighbour;
    });

    texts.splice(at + 1, 0, { ...text, removed: true });
  }

  return now;
}

// Texts that say the same as before are the same objects, so that a page draws only the others again.
export function withSameTexts(before: Draft, now: Draft): Draft {
  const texts = now.texts.map(function choose(text, place: number): DraftText {
    const last = before.texts[place];
    const same: boolean = last !== undefined && last.id === text.id && last.name === text.name && last.body === text.body && last.written === text.written && last.removed === text.removed;

    return same && last ? last : text;
  });

  return { ...now, texts };
}

export function findText(card: Draft, id: string): DraftText | undefined {
  return card.texts.find(function isIt(text): boolean {
    return text.id === id;
  });
}

function show(text: OpenText): DraftText {
  return { ...text, removed: false };
}
