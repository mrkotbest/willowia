import type { ReactNode } from 'react';
import { getDatabase } from '../../../database/database.ts';
import { listBooks } from '../../../operations/books.ts';
import { requireAuthor } from '../../../sign-in/author.ts';
import { requireProfile } from '../../../sign-in/profile.ts';
import { BookFrame } from '../../book/book-frame.tsx';
import { openBook } from '../../book/open-book.ts';

interface Properties {
  params: Promise<{ id: string }>;
  children: ReactNode;
}

export default async function Layout({ params, children }: Properties) {
  const book = await openBook((await params).id);
  const books = await listBooks(getDatabase(), await requireAuthor());
  const others = books.filter(function isOther({ id }): boolean {
    return id !== book.id;
  });

  return <BookFrame saved={book} others={others} profile={await requireProfile()}>{children}</BookFrame>;
}
