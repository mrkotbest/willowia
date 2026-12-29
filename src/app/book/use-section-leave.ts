'use client';

import { useLayoutEffect, useRef } from 'react';
import type { OpenBook } from '../../books/book.ts';
import { isIdentifier } from '../../books/identifier.ts';
import { carryPane } from '../settings/pane-address.ts';
import { useLeave } from '../use-leave.ts';
import { addressOfSection } from './section-address.ts';
import { useAskedSection } from './use-open-section.ts';

// For after a section was deleted: leads on to the first one that is left when the open page, or its card, has lost its section.
export function useSectionLeave({ id: book, sections }: OpenBook, cardSection: string | undefined): () => Promise<void> {
  const asked: string | undefined = useAskedSection(cardSection);
  const leave = useLeave();
  const latest = useRef({ asked, sections });

  // The server answers later, and by then another section may be open, or gone as well.
  useLayoutEffect(function follow(): void {
    latest.current = { asked, sections };
  }, [asked, sections]);

  return async function leaveLost(): Promise<void> {
    const { asked: open, sections: left } = latest.current;
    const found: boolean = left.some(function isOpen({ id }): boolean {
      return id === open;
    });

    if (open === undefined || found)
      return;

    // Until the server has answered, a new section has no page.
    const first = left.find(function isKept({ id }): boolean {
      return isIdentifier(id);
    });

    const address: string = addressOfSection(book, first?.id);

    carryPane(address);
    await leave(address);
  };
}
