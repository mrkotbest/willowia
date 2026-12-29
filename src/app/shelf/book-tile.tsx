'use client';

import { useRef } from 'react';
import type { MouseEvent } from 'react';
import type { Book } from '../../books/book.ts';
import { Ago } from '../../parts/ago.tsx';
import { useReady } from '../../parts/use-ready.ts';
import { fill } from '../../texts/fill.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { Cover } from '../covers/cover.tsx';
import { BookMenu } from './book-menu.tsx';
import { travelName } from './travel-name.ts';

interface Properties {
  book: Book;
  onTake: (id: string) => void;
  onSetUp: (id: string) => void;
  // The element is its place on the shelf, beside which the focus goes on.
  onDelete: (id: string, place: Element | null | undefined) => void;
}

// A book that stands on the shelf. A press takes it to the showcase and does not enter it.
export function BookTile({ book: { id, name, drawing, changed }, onTake, onSetUp, onDelete }: Properties) {
  const { shelf } = useTexts();
  const ready: boolean = useReady();
  const cover = useRef<HTMLButtonElement>(null);

  function take({ detail }: MouseEvent): void {
    // After the first click of a double one another book may have come under the pointer.
    if (detail < 2)
      onTake(id);
  }

  function setUp(): void {
    onSetUp(id);
  }

  function remove(): void {
    onDelete(id, cover.current?.closest('li'));
  }

  return (
    <div className="flex flex-col gap-3">
      <button ref={cover} type="button" disabled={!ready} aria-label={fill(shelf.take, { name })} onClick={take} className="group/cover rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring" style={{ viewTransitionName: travelName(id) }}>
        <Cover name={name} drawing={drawing} className="w-full shadow-[0_14px_30px_-16px_rgb(0_0_0/.5)] transition-transform duration-300 group-hover/cover:-translate-y-1" />
      </button>
      <div className="flex items-start gap-1">
        <div className="min-w-0 flex-1 text-sm">
          <p className="truncate font-medium">{name}</p>
          <p className="text-xs text-muted-foreground"><Ago time={changed} /></p>
        </div>
        <BookMenu name={name} onSetUp={setUp} onDelete={remove} className="-mt-1 -mr-1" />
      </div>
    </div>
  );
}
