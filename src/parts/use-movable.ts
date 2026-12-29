'use client';

import type { KeyboardEvent, PointerEvent } from 'react';
import { startDrag } from './drag.ts';
import type { Landing } from './drag.ts';

interface Properties {
  thing: { id: string; name: string; list: string };
  // Nothing is taken or moved while it is false, as when a search hides some of the cards.
  movable: boolean;
  onStep: (step: -1 | 1) => void;
  onLand: (landing: Landing) => void;
}

interface Holder {
  'data-place': string;
  'data-list': string;
}

interface Link {
  draggable: false;
  onPointerDown: (event: PointerEvent) => void;
  onKeyDown: (event: KeyboardEvent) => void;
}

// Up and left are earlier, down and right later.
const STEPS: Record<string, -1 | 1> = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 };

// What a card in a grid, a card in a list and a section in the tree share: taken by the pointer, moved by Alt with an arrow.
export function useMovable({ thing, movable, onStep, onLand }: Properties): { holder: Holder; link: Link } {
  function take(event: PointerEvent): void {
    if (movable)
      startDrag(event, thing, onLand);
  }

  function press(event: KeyboardEvent): void {
    const step: -1 | 1 | undefined = STEPS[event.key];

    if (!event.altKey || step === undefined)
      return;

    // The browser would go back or forward with the same keys.
    event.preventDefault();

    if (movable)
      onStep(step);
  }

  return {
    holder: { 'data-place': thing.id, 'data-list': thing.list },
    link: { draggable: false, onPointerDown: take, onKeyDown: press },
  };
}
