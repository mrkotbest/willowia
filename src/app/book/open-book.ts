import { cache } from 'react';
import type { OpenBook } from '../../books/book.ts';
import type { Section } from '../../books/section.ts';
import { getDatabase } from '../../database/database.ts';
import { readBook } from '../../operations/books.ts';
import { readSection } from '../../operations/sections.ts';
import { requireAuthor } from '../../sign-in/author.ts';
import { orNotFound } from './or-not-found.ts';

// A page and the tree beside it are drawn for one request, and read the book once.
export const openBook = cache(async function open(id: string): Promise<OpenBook> {
  return orNotFound(readBook(getDatabase(), await requireAuthor(), id));
});

export async function openSection(book: string, id: string): Promise<Section> {
  return orNotFound(readSection(getDatabase(), await requireAuthor(), book, id));
}
