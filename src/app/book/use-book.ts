'use client';

import { createContext, useContext } from 'react';
import type { useBookChanges } from './use-book-changes.ts';

type BookState = ReturnType<typeof useBookChanges>;

export const BookContext = createContext<BookState | undefined>(undefined);

// The open book as it stands on the page, and what can be done to it.
export function useBook(): BookState {
  const state = useContext(BookContext);

  if (state === undefined)
    throw new Error('A book is known only inside its own pages');

  return state;
}
