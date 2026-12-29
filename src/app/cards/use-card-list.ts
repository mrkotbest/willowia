'use client';

import { useMemo, useState } from 'react';
import { without } from '../../books/by-id.ts';
import type { ListedCard } from '../../books/card.ts';
import { inOrder, moveBeside } from '../../books/order.ts';
import type { Order, Side } from '../../books/order.ts';
import type { Section } from '../../books/section.ts';
import { useKept } from '../../parts/use-kept.ts';
import { fill } from '../../texts/fill.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { useBook } from '../book/use-book.ts';
import { moveCard } from '../books/actions.ts';
import { useTrash } from '../trash/use-trash.ts';
import type { Move, Step } from './card-member.ts';
import { useTitle } from './use-title.ts';

interface CardList<Item> {
  // In the order they are shown in.
  cards: Item[];
  // The new place of a card that was moved by a key, for a screen reader.
  said: string;
  move: Move;
  step: Step;
  remove(this: void, card: ListedCard): void;
  // Forgets what was said of a move, as it no longer holds once the search shows other cards.
  hush(this: void): void;
}

interface Listed<Item> {
  order: Order;
  cards: Item[];
}

// The cards of a section as the author sees and moves them. They come from the server in the order by hand.
export function useCardList<Item extends ListedCard>({ order }: Section, saved: Item[]): CardList<Item> {
  const { site, tree } = useTexts();
  const titleOf = useTitle();
  const { book } = useBook();
  const { remove: putInTrash } = useTrash();
  const [said, say] = useState<string>('');
  const listed = useMemo(function join(): Listed<Item> {
    return { order, cards: saved };
  }, [order, saved]);
  const [current, change] = useKept(listed, site.notSaved);
  const cards = putInOrder(current);

  // Moving by hand goes on from what one sees, and the order becomes one by hand.
  function move(id: string, neighbour: string, side: Side): void {
    change(function predict(before) {
      return { order: 'hand', cards: moveBeside(putInOrder(before), id, neighbour, side) };
    }, function keep() {
      return moveCard(book.id, id, neighbour, side);
    });
  }

  function step({ id, name }: ListedCard, by: -1 | 1): void {
    const place: number = cards.findIndex(function isMoved(card): boolean {
      return card.id === id;
    });
    const neighbour = cards[place + by];

    if (place < 0 || neighbour === undefined)
      return;

    move(id, neighbour.id, by < 0 ? 'before' : 'after');
    say(fill(tree.place, { name: titleOf(name), place: place + by + 1, count: cards.length }));
  }

  function remove({ id, name }: ListedCard): void {
    hush();
    change(function predict(before) {
      return { ...before, cards: without(before.cards, id) };
    }, function keep() {
      return putInTrash({ kind: 'card', book: book.id, id, name });
    });
  }

  function hush(): void {
    say('');
  }

  return { cards, said, move, step, remove, hush };
}

function putInOrder<Item extends ListedCard>({ order, cards }: Listed<Item>): Item[] {
  return inOrder(cards, order);
}
