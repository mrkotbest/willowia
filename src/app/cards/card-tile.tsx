'use client';

import Link from 'next/link';
import { LandingMark } from '../../parts/landing-mark.tsx';
import { Portrait } from './portrait.tsx';
import { useCardPlace } from './use-card-place.ts';
import type { CardMember } from './card-member.ts';

// A card shown as a portrait with its name and summary beneath.
export function CardTile({ card, ...place }: CardMember) {
  const { holder, link, home, address, title } = useCardPlace({ card, ...place });

  return (
    <li {...holder} className="relative min-w-0">
      <LandingMark id={card.id} />
      <Link ref={home} href={address} {...link} className="group/tile flex flex-col gap-2 outline-none">
        <Portrait name={card.name} className="aspect-4/5 w-full rounded-[14px] text-[60px] group-focus-visible/tile:ring-2 group-focus-visible/tile:ring-ring" />
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium">{title}</span>
          {card.summary !== '' && <span className="truncate text-[13px] text-muted-foreground">{card.summary}</span>}
        </span>
      </Link>
    </li>
  );
}
