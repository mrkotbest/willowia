'use client';

import { cn } from 'cn';
import type { Side } from '../books/order.ts';
import { useLanding } from './drag.ts';

// Where the line lies by the edge of the place: down between places that stand side by side, across between those that lie one under another.
const EDGES: Record<'across' | 'down', Record<Side, string>> = {
  across: { before: 'inset-y-1 w-0.5 -left-px', after: 'inset-y-1 w-0.5 -right-px' },
  down: { before: 'inset-x-1 h-0.5 -top-px', after: 'inset-x-1 h-0.5 -bottom-px' },
};

// A line where the dragged thing would land beside this one.
export function LandingMark({ id }: { id: string }) {
  const landing = useLanding(id);

  if (landing === undefined)
    return undefined;

  return <span className={cn('pointer-events-none absolute z-10 rounded-full bg-primary', EDGES[landing.across ? 'across' : 'down'][landing.side])} />;
}
