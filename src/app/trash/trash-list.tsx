'use client';

import { useState } from 'react';
import type { Trashed } from '../../books/trash.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { daysLeft } from './days-left.ts';
import { TrashRow } from './trash-row.tsx';

interface Properties {
  things: Trashed[];
  onTakeBack: (thing: Trashed) => void;
}

// The time is taken once, when the list opens, so that the days left in its rows agree with one another.
export function TrashList({ things, onTakeBack }: Properties) {
  const { trash } = useTexts();
  const [now] = useState<number>(Date.now);

  return (
    <ul aria-label={trash.trash} className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-2 pb-3">
      {things.map(function draw(thing) {
        return <TrashRow key={thing.id} thing={thing} days={daysLeft(thing.removed, now)} onTakeBack={onTakeBack} />;
      })}
    </ul>
  );
}
