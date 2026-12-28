'use client';

import type { EventName } from './story.ts';

interface Properties {
  event: EventName;
  name: string;
  chosen: boolean;
  onChoose: (event: EventName) => void;
}

export function EventPoint({ event, name, chosen, onChoose }: Properties) {
  function choose(): void {
    onChoose(event);
  }

  return (
    <label className="group relative flex flex-1 cursor-pointer flex-col items-center gap-2 text-sm text-foreground/75 before:absolute before:top-1.75 before:right-1/2 before:h-0.5 before:w-full before:bg-foreground/15 first:before:hidden has-checked:font-medium has-checked:text-foreground">
      <input type="radio" name="event" value={event} checked={chosen} onChange={choose} className="z-10 size-4 cursor-pointer appearance-none rounded-full border-2 border-muted-foreground/50 bg-background transition-colors outline-none group-hover:border-primary checked:border-primary checked:bg-primary focus-visible:ring-2 focus-visible:ring-ring" />
      <span className="max-w-40 px-1.5 text-center leading-4.5 text-balance">{name}</span>
    </label>
  );
}
