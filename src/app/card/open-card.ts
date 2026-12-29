import type { ListedCard } from '../../books/card.ts';
import { getDatabase } from '../../database/database.ts';
import { listCards, readCard } from '../../operations/cards.ts';
import { requireAuthor } from '../../sign-in/author.ts';
import { readBody } from '../../writing/markdown.ts';
import { orNotFound } from '../book/or-not-found.ts';
import type { OpenCard, OpenText } from './saving/draft.ts';

export async function openCard(book: string, id: string): Promise<OpenCard> {
  const card = await orNotFound(readCard(getDatabase(), await requireAuthor(), book, id));
  const texts = card.texts.map(function open(text): OpenText {
    return { ...text, written: readBody(text.body) };
  });

  return { ...card, texts };
}

export async function openListedCards(book: string, section: string): Promise<ListedCard[]> {
  return orNotFound(listCards(getDatabase(), await requireAuthor(), book, section));
}
