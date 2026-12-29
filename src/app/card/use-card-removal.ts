'use client';

import { findBeside } from '../../books/by-id.ts';
import type { ListedCard } from '../../books/card.ts';
import { inOrder } from '../../books/order.ts';
import type { Section } from '../../books/section.ts';
import { addressOfSection } from '../book/section-address.ts';
import { useBook } from '../book/use-book.ts';
import { findMember } from '../cards/find-member.ts';
import { useOpenRemoval } from '../trash/use-open-removal.ts';

// Deletes the open card. The page goes to its section, and the focus there to the card that stood beside it.
export function useCardRemoval(section: Section | undefined, listed: ListedCard[]): (id: string, name: string) => void {
  const { book: { id: book } } = useBook();
  const remove = useOpenRemoval();

  return function removeCard(id: string, name: string): void {
    const beside = findBeside(inOrder(listed, section?.order ?? 'hand'), id);

    remove({ kind: 'card', book, id, name }, {
      address: addressOfSection(book, section?.id),
      find: function find() {
        return findMember(beside?.id);
      },
    });
  };
}
