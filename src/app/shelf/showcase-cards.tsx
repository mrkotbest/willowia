'use client';

import Link from 'next/link';
import type { ListedCard } from '../../books/card.ts';
import { AwaitedBook } from '../book/awaited-book.tsx';
import { addressOfCard } from '../cards/card-address.ts';
import { Portrait } from '../cards/portrait.tsx';
import { useTitle } from '../cards/use-title.ts';

interface Properties {
  // The name of the book.
  name: string;
  book: string;
  cards: ListedCard[];
  className: string;
}

// The first cards of the book, each of which leads to it. A phone shows them after the button that opens the book.
export function ShowcaseCards({ name, book, cards, className }: Properties) {
  const titleOf = useTitle();

  return (
    <ul aria-label={name} className={className}>
      {cards.map(function draw({ id, name: own, summary }) {
        return (
          <li key={id} className="min-w-0">
            <Link href={addressOfCard(book, id)} className="flex items-center gap-3 rounded-lg p-1 outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring">
              <Portrait name={own} className="size-10 rounded-md" />
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium">{titleOf(own)}</span>
                {summary !== '' && <span className="truncate text-[13px] text-muted-foreground">{summary}</span>}
              </span>
              <AwaitedBook />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
