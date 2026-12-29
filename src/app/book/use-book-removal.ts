'use client';

import { findChosen } from '../shelf/find-chosen.ts';
import { useOpenRemoval } from '../trash/use-open-removal.ts';
import { useBook } from './use-book.ts';

// Deletes the open book. The page goes to the shelf, and the focus there to the book that lies in the showcase then.
export function useBookRemoval(): () => void {
  const { book: { id, name } } = useBook();
  const remove = useOpenRemoval();

  return function removeBook(): void {
    remove({ kind: 'book', book: id, id, name }, { address: '/books', find: findChosen });
  };
}
