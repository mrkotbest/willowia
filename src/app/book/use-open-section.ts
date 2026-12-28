'use client';

import { useParams } from 'next/navigation';
import type { Section } from '../../books/section.ts';
import { useBook } from './use-book.ts';

// The section whose page is open. The page of the book itself shows the first one.
export function useOpenSection(): Section | undefined {
  const { book: { sections } } = useBook();
  const { section } = useParams<{ section?: string }>();

  if (section === undefined)
    return sections[0];

  return sections.find(function isOpen({ id }): boolean {
    return id === section;
  });
}
