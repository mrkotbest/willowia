import type { ExcerptedCard } from '../../books/card.ts';
import { getDatabase } from '../../database/database.ts';
import { listCardsWithExcerpts } from '../../operations/cards.ts';
import { requireAuthor } from '../../sign-in/author.ts';
import { excerptOf } from '../../writing/excerpt.ts';
import { orNotFound } from '../book/or-not-found.ts';

// The cards of a section in the order by hand, each with its first words turned into plain ones.
export async function openExcerptedCards(book: string, section: string): Promise<ExcerptedCard[]> {
  const cards: ExcerptedCard[] = await orNotFound(listCardsWithExcerpts(getDatabase(), await requireAuthor(), book, section));

  return cards.map(function plain(card: ExcerptedCard): ExcerptedCard {
    return { ...card, excerpt: excerptOf(card.excerpt) };
  });
}
