'use client';

import { FileQuestionMarkIcon } from 'lucide-react';
import Link from 'next/link';
import { buttonLook } from '../../parts/button-look.ts';
import { EmptyNote } from '../../parts/empty-note.tsx';
import { useTexts } from '../../texts/use-texts.ts';
import { PageHeader } from './page-header.tsx';
import { useBook } from './use-book.ts';

// What an address inside a book shows when nothing of the book is there.
export function MissingPage() {
  const { missing } = useTexts();
  const { book } = useBook();

  return (
    <>
      <PageHeader title={missing.heading} />
      <EmptyNote icon={FileQuestionMarkIcon} title={missing.heading} lead={missing.lead}>
        <Link href={`/books/${book.id}`} className={buttonLook({ kind: 'outline' })}>{missing.book}</Link>
      </EmptyNote>
    </>
  );
}
