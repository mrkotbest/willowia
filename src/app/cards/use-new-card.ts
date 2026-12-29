'use client';

import { useRouter } from 'next/navigation';
import { useRef } from 'react';
import { log } from '../../log.ts';
import { announce } from '../../parts/other-windows.ts';
import { warn } from '../../parts/notify.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { useBook } from '../book/use-book.ts';
import { addCard } from '../books/actions.ts';
import { addressOfNew } from '../card/writing-address.ts';

// Makes a card in the section and opens it to be written. Pressed again before the card is there, it does nothing.
export function useNewCard(section: string): () => void {
  const { site } = useTexts();
  const { book } = useBook();
  const router = useRouter();
  const busy = useRef<boolean>(false);

  return function add(): void {
    if (busy.current)
      return;

    // Until the page has moved on, another press would make another card.
    busy.current = true;

    addCard(book.id, section).then(function open(id: string): void {
      announce();
      router.push(addressOfNew(book.id, id));
    }, function fail(error: unknown): void {
      log.error('A card was not added', error);
      busy.current = false;
      warn(site.notSaved);
    });
  };
}
