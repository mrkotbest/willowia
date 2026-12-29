import type { ListedCard } from '../../books/card.ts';

const GAP: RegExp = /\s+/;

// The two dots over a letter, once they are taken apart from it.
const DOTS: RegExp = /\u0308/g;

// The cards that have every typed word somewhere in the name or the summary.
export function findCards<Item extends ListedCard>(cards: Item[], query: string): Item[] {
  const words: string[] = fold(query).split(GAP).filter(Boolean);

  if (words.length === 0)
    return cards;

  return cards.filter(function fits({ name, summary }): boolean {
    const text: string = fold(`${name} ${summary}`);

    return words.every(function isIn(word: string): boolean {
      return text.includes(word);
    });
  });
}

// Neither the case of a letter nor two dots over it tell one word from another, as in Russian they are often left out.
function fold(words: string): string {
  return words.toLowerCase().normalize('NFD').replace(DOTS, '');
}
