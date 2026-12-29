'use client';

import { cn } from 'cn';
import { BookIcon, FileTextIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useId, useRef } from 'react';
import type { Trashed } from '../../books/trash.ts';
import { Button } from '../../parts/button.tsx';
import { refocusBeside } from '../../parts/refocus.ts';
import { countOf } from '../../texts/count.ts';
import { fill } from '../../texts/fill.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { useTitle } from '../cards/use-title.ts';
import { SECTION_ICONS } from '../section-icons.ts';

interface Properties {
  thing: Trashed;
  // How many days it still stays here.
  days: number;
  onTakeBack: (thing: Trashed) => void;
}

// A section shows the icon the author has chosen for it.
const ICONS: Record<Exclude<Trashed['kind'], 'section'>, LucideIcon> = { book: BookIcon, card: FileTextIcon };

// From so many days on the row warns that they are running out.
const LAST_DAYS: number = 3;

export function TrashRow({ thing, days, onTakeBack }: Properties) {
  const { card, language, trash } = useTexts();
  const titleOf = useTitle();
  const heading: string = useId();
  const row = useRef<HTMLLIElement>(null);
  const Icon = thing.kind === 'section' ? SECTION_ICONS[thing.icon] : ICONS[thing.kind];

  function tell(): string {
    switch (thing.kind) {
      case 'book':
        return trash.book;
      case 'section':
        return fill(trash.section, { cards: countOf(thing.cards, card.count, language) });
      case 'card':
        return thing.section;
    }
  }

  function takeBack(): void {
    const sheet = row.current?.closest('[role=dialog]');

    // Without a row left the focus stays in the sheet, which holds nothing else but its cross.
    refocusBeside(row.current, 'button', function findCross() {
      return sheet?.querySelector<HTMLElement>('button');
    });
    onTakeBack(thing);
  }

  return (
    <li ref={row} className="flex items-center gap-3 rounded-lg p-2">
      <Icon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0 flex-1">
        <p id={heading} className="truncate text-sm">{titleOf(thing.name)}</p>
        <p className="text-xs wrap-anywhere text-muted-foreground">
          {`${tell()}, `}
          <span className={cn(days <= LAST_DAYS && 'text-destructive')}>{days <= 1 ? trash.tomorrow : countOf(days, trash.left, language)}</span>
        </p>
      </div>
      <Button kind="outline" aria-describedby={heading} onClick={takeBack}>{trash.takeBack}</Button>
    </li>
  );
}
