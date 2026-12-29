'use client';

import { cn } from 'cn';
import { ChevronRightIcon } from 'lucide-react';
import Link from 'next/link';
import { buttonLook } from '../../parts/button-look.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { addressOfSection } from './section-address.ts';
import { useBook } from './use-book.ts';

interface Properties {
  section: { id: string; name: string };
  title: string;
}

// The way from a card back to its section, whatever cards were seen in between.
export function Crumb({ section: { id, name }, title }: Properties) {
  const { card } = useTexts();
  const { book } = useBook();

  return (
    <nav aria-label={card.where} className="flex min-w-0 items-center text-sm">
      <Link href={addressOfSection(book.id, id)} className={cn(buttonLook({ kind: 'quiet' }), 'min-w-0 shrink text-muted-foreground')}>
        <span className="truncate">{name}</span>
      </Link>
      <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground max-sm:hidden" />
      <span className="min-w-0 truncate px-2 font-medium max-sm:hidden">{title}</span>
    </nav>
  );
}
