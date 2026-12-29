import { cache } from 'react';
import type { TrashedBook } from '../../books/trash.ts';
import { getDatabase } from '../../database/database.ts';
import { listTrashedBooks } from '../../operations/trash.ts';
import { requireAuthor } from '../../sign-in/author.ts';

// The shelf counts the deleted books and the top bar lists them, and they are read once.
export const readDeleted = cache(async function read(): Promise<TrashedBook[]> {
  return listTrashedBooks(getDatabase(), await requireAuthor());
});
