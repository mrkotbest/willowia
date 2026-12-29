'use client';

import Link from 'next/link';
import { LandingMark } from '../../parts/landing-mark.tsx';
import type { CardMember } from './card-member.ts';
import { useCardPlace } from './use-card-place.ts';

// A card shown as a slip of words: its name, summary and the beginning of its first text.
export function CardSlip({ card, ...place }: CardMember) {
  const { holder, link, home, address, title } = useCardPlace({ card, ...place });

  return (
    <li {...holder} className="relative min-w-0">
      <LandingMark id={card.id} />
      <Link ref={home} href={address} {...link} className="flex h-full min-w-0 flex-col gap-1 rounded-[14px] p-4 ring-1 ring-border outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring">
        <span className="text-base font-medium wrap-anywhere">{title}</span>
        {card.summary !== '' && <span className="text-sm text-muted-foreground wrap-anywhere">{card.summary}</span>}
        {card.excerpt !== '' && <span className="line-clamp-3 text-sm text-foreground/80 wrap-anywhere">{card.excerpt}</span>}
      </Link>
    </li>
  );
}
