'use client';

import { useRef } from 'react';
import type { KeyboardEvent, MouseEvent, PointerEvent } from 'react';

interface Properties {
  name: string;
  width: number;
  least: number;
  usual: number;
  most: number;
  // The width while the edge is still being moved, and then the one it was left at.
  onMove: (width: number) => void;
  onSettle: (width: number) => void;
}

interface Grip {
  // Where the pointer took hold of the edge, less the width there.
  from: number;
  width: number;
}

// How far an arrow key moves it, in pixels.
const STEP: number = 16;

const STEPS: Record<string, number> = { ArrowLeft: -STEP, ArrowRight: STEP };

// The line between two columns: it is dragged, moved by the arrow keys, and goes back to the usual width by a double click.
export function ColumnEdge({ name, width, least, usual, most, onMove, onSettle }: Properties) {
  // Kept beside the page, which may not have been drawn again since the last movement when the edge is let go.
  const grip = useRef<Grip | undefined>(undefined);

  function limit(wanted: number): number {
    return Math.round(Math.min(most, Math.max(least, wanted)));
  }

  function take({ button, clientX, currentTarget, pointerId }: PointerEvent<HTMLElement>): void {
    if (button !== 0)
      return;

    currentTarget.setPointerCapture(pointerId);
    grip.current = { from: clientX - width, width };
  }

  function drag({ clientX }: PointerEvent<HTMLElement>): void {
    if (grip.current === undefined)
      return;

    grip.current.width = limit(clientX - grip.current.from);
    onMove(grip.current.width);
  }

  function letGo(): void {
    onSettle(grip.current?.width ?? width);
    grip.current = undefined;
  }

  function reset(): void {
    onSettle(usual);
  }

  function step(event: KeyboardEvent): void {
    const by: number | undefined = STEPS[event.key];

    if (by === undefined)
      return;

    event.preventDefault();
    onMove(limit(width + by));
  }

  function settle(): void {
    onSettle(width);
  }

  return (
    <div role="separator" tabIndex={0} aria-orientation="vertical" aria-label={name} aria-valuenow={width} aria-valuemin={least} aria-valuemax={most} onMouseDown={selectNothing} onPointerDown={take} onPointerMove={drag} onLostPointerCapture={letGo} onDoubleClick={reset} onKeyDown={step} onKeyUp={settle} onBlur={settle} className="absolute inset-y-0 right-0 z-10 w-2 cursor-col-resize touch-none outline-none select-none after:absolute after:inset-y-0 after:left-1/2 after:w-0.5 after:-translate-x-1/2 after:rounded-full after:transition-colors hover:after:bg-primary/50 focus-visible:after:bg-primary active:after:bg-primary" />
  );
}

// Safari would select the words the pointer goes over, and carry them away the next time the edge is taken.
function selectNothing(event: MouseEvent): void {
  event.preventDefault();
}
