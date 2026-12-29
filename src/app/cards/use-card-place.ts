'use client';

import { useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { ListedCard } from '../../books/card.ts';
import type { Landing } from '../../parts/drag.ts';
import { useMovable } from '../../parts/use-movable.ts';
import { useBook } from '../book/use-book.ts';
import { addressOfCard } from './card-address.ts';
import type { CardMember } from './card-member.ts';
import { useTitle } from './use-title.ts';

type Movable = ReturnType<typeof useMovable>;

interface CardPlace {
  holder: Movable['holder'];
  link: Movable['link'];
  home: RefObject<HTMLAnchorElement | null>;
  address: string;
  // What the card is called where it is shown; a card without a name is untitled.
  title: string;
}

// The list of cards is one for the tiles, the slips and the rows: its member leads to the card, is taken by the pointer and moved by keys.
export function useCardPlace({ card, place, count, movable, onStep, onMove }: CardMember<ListedCard>): CardPlace {
  const { id, name } = card;
  const titleOf = useTitle();
  const { book } = useBook();
  const home = useRef<HTMLAnchorElement>(null);
  const keepFocus = useRef<boolean>(false);
  const title: string = titleOf(name);
  const { holder, link } = useMovable({ thing: { id, name: title, list: 'cards' }, movable, onStep: step, onLand: land });

  // A card that was moved by a key is put back into the page as a new element in the browsers that drop the focus then.
  useLayoutEffect(function hold(): void {
    if (keepFocus.current) {
      keepFocus.current = false;
      home.current?.focus();
    }
  });

  function step(by: -1 | 1): void {
    if (place + by < 0 || place + by >= count)
      return;

    keepFocus.current = true;
    onStep(card, by);
  }

  function land({ neighbour, side }: Landing): void {
    onMove(id, neighbour, side);
  }

  return { holder, link, home, address: addressOfCard(book.id, id), title };
}
