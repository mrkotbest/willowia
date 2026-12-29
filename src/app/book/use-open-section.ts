'use client';

import { useParams } from 'next/navigation';
import type { Section } from '../../books/section.ts';
import { useBook } from './use-book.ts';
import { useTree } from './use-tree.ts';

// The section whose page is open, or that holds the open card. The page of the book itself shows the first one.
export function useOpenSection(): Section | undefined {
  const { book: { sections } } = useBook();
  const { cardSection } = useTree();
  const { section, card } = useParams<{ section?: string; card?: string }>();
  const open: string | undefined = card === undefined ? section : cardSection;

  if (card === undefined && section === undefined)
    return sections[0];

  return sections.find(function isOpen({ id }): boolean {
    return id === open;
  });
}
