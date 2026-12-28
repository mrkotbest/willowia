'use client';

import { useDrag } from './drag.ts';

// How far from the pointer it stays, in pixels.
const DISTANCE: number = 12;

// The name of what is being dragged, beside the pointer.
export function DragGhost() {
  const drag = useDrag();

  return drag && (
    <div aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-60 max-w-60 truncate rounded-lg bg-primary px-2.5 py-1 text-sm font-medium text-primary-foreground shadow-lg" style={{ transform: `translate(${drag.x + DISTANCE}px, ${drag.y + DISTANCE}px)` }}>
      {drag.thing.name}
    </div>
  );
}
