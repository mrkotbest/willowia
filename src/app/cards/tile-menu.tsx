'use client';

import type { ListedCard } from '../../books/card.ts';
import { fill } from '../../texts/fill.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { CardMenu } from './card-menu.tsx';
import type { Remove } from './card-member.ts';

interface Properties {
  card: ListedCard;
  // What it is called where it is shown.
  name: string;
  onRemove: Remove;
}

// The menu in the corner of a tile or a slip. A computer shows it on hover, with the focus, and while it is open.
export function TileMenu({ card, name, onRemove }: Properties) {
  const { site } = useTexts();

  function remove(): void {
    onRemove(card);
  }

  return <CardMenu name={fill(site.actions, { name })} kind="secondary" size="smallIcon" onDelete={remove} className="absolute top-2 right-2 aria-expanded:opacity-100 md:pointer-fine:not-group-focus-within/member:not-group-hover/member:not-aria-expanded:opacity-0" />;
}
