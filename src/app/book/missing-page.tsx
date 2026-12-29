'use client';

import { FileQuestionMarkIcon } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useEffectEvent, useState } from 'react';
import type { Trashed } from '../../books/trash.ts';
import { buttonLook } from '../../parts/button-look.ts';
import { EmptyNote } from '../../parts/empty-note.tsx';
import { useTexts } from '../../texts/use-texts.ts';
import { PageHeader } from './page-header.tsx';
import { useBook } from './use-book.ts';
import { useTree } from './use-tree.ts';

// What an address inside a book shows when nothing of the book is there.
export function MissingPage() {
  const { missing } = useTexts();
  const { book } = useBook();
  const { trashed, tryAgain } = useTree();
  const inTrash: string = trashed.map(identify).join();
  const [before] = useState<string>(inTrash);

  // Next.js keeps this page for as long as the address is the same, even when what was missing is out of the trash.
  const watch = useEffectEvent(function watch(): void {
    if (inTrash !== before)
      tryAgain();
  });

  useEffect(function follow(): void {
    watch();
  }, [inTrash]);

  return (
    <>
      <PageHeader title={missing.heading} />
      <EmptyNote icon={FileQuestionMarkIcon} title={missing.heading} lead={missing.lead}>
        <Link href={`/books/${book.id}`} className={buttonLook({ kind: 'outline' })}>{missing.book}</Link>
      </EmptyNote>
    </>
  );
}

function identify({ id }: Trashed): string {
  return id;
}
