'use client';

import { cn } from 'cn';
import Link from 'next/link';
import { useEffect } from 'react';
import type { ListedCard } from '../../books/card.ts';
import type { Look } from '../../books/section.ts';
import { LandingMark } from '../../parts/landing-mark.tsx';
import type { CardMember } from '../cards/card-member.ts';
import { Portrait } from '../cards/portrait.tsx';
import { useCardPlace } from '../cards/use-card-place.ts';

interface Properties extends CardMember<ListedCard> {
  look: Look;
  current: boolean;
}

// A card in the list beside the open one: a link, moved by the pointer or by Alt with an arrow.
export function CardListRow({ look, current, ...member }: Properties) {
  const { holder, link, home, address, title } = useCardPlace(member);
  const { id, name, summary } = member.card;

  // The open card is in view when the page opens, unless it is already.
  useEffect(function show(): void {
    if (current)
      home.current?.scrollIntoView({ block: 'nearest' });
  }, [current, home]);

  return (
    <li {...holder} className="relative">
      <LandingMark id={id} />
      <Link ref={home} href={address} {...link} aria-current={current ? 'page' : undefined} className="flex items-center gap-2 rounded-md p-2 outline-none select-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-[current=page]:bg-muted">
        <Portrait name={name} className={cn('size-10 text-lg', look === 'portraits' ? 'rounded-full' : 'rounded-md')} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-medium">{title}</span>
          <span className="truncate text-xs text-muted-foreground">{summary}</span>
        </span>
      </Link>
    </li>
  );
}
