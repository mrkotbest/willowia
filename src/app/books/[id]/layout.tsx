import type { ReactNode } from 'react';
import { without } from '../../../books/by-id.ts';
import { getDatabase } from '../../../database/database.ts';
import { listBooks } from '../../../operations/books.ts';
import { listTrash } from '../../../operations/trash.ts';
import { requireAuthor } from '../../../sign-in/author.ts';
import { requireProfile } from '../../../sign-in/profile.ts';
import { BookFrame } from '../../book/book-frame.tsx';
import { openBook } from '../../book/open-book.ts';
import { orNotFound } from '../../book/or-not-found.ts';

interface Properties {
  params: Promise<{ id: string }>;
  children: ReactNode;
}

export default async function Layout({ params, children }: Properties) {
  const book = await openBook((await params).id);
  const author: string = await requireAuthor();
  const [books, trashed] = await Promise.all([listBooks(getDatabase(), author), orNotFound(listTrash(getDatabase(), author, book.id))]);

  return <BookFrame saved={book} others={without(books, book.id)} trashed={trashed} profile={await requireProfile()}>{children}</BookFrame>;
}
