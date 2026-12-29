'use client';

import { useParams } from 'next/navigation';
import type { Section } from '../../books/section.ts';
import { useBook } from './use-book.ts';
import { useTree } from './use-tree.ts';

interface Parameters extends Record<string, string | undefined> {
  section?: string;
  card?: string;
}

// The section whose page is open, or that holds the open card. The page of the book itself shows the first one.
export function useOpenSection(): Section | undefined {
  const { book: { sections } } = useBook();
  const { cardSection } = useTree();
  const { section, card } = useParams<Parameters>();
  const asked: string | undefined = useAskedSection(cardSection);

  if (card === undefined && section === undefined)
    return sections[0];

  return sections.find(function isOpen({ id }): boolean {
    return id === asked;
  });
}

// The same by the address and by what the page of a card tells, also when the section is not there any more.
export function useAskedSection(cardSection: string | undefined): string | undefined {
  const { section, card } = useParams<Parameters>();

  return card === undefined ? section : cardSection;
}
