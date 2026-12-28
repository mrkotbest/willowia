'use client';

import { cn } from 'cn';
import type { Side } from '../books/order.ts';
import { useLandingSide } from './drag.ts';

// A line where the dragged thing would land beside this one.
export function LandingMark({ id }: { id: string }) {
  const side: Side | undefined = useLandingSide(id);

  return side && <span className={cn('pointer-events-none absolute inset-x-1 z-10 h-0.5 rounded-full bg-primary', side === 'before' ? '-top-px' : '-bottom-px')} />;
}
