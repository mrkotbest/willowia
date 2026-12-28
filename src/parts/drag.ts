'use client';

import { useSyncExternalStore } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { Side } from '../books/order.ts';

interface Dragged {
  id: string;
  name: string;
}

export interface Landing {
  // The thing it would land beside.
  neighbour: string;
  side: Side;
}

interface Drag {
  thing: Dragged;
  x: number;
  y: number;
  landing: Landing | undefined;
}

// How far a mouse goes, in pixels, and how long a finger rests, in milliseconds, before a press becomes a drag.
const FAR: number = 6;
const REST: number = 350;

const listeners = new Set<() => void>();

let current: Drag | undefined;

export function useDrag(): Drag | undefined {
  return useSyncExternalStore(subscribe, function read(): Drag | undefined {
    return current;
  }, function rest(): undefined {});
}

// On which side of this thing the dragged one would land, so that only the places concerned are drawn again.
export function useLandingSide(id: string): Side | undefined {
  return useSyncExternalStore(subscribe, function read(): Side | undefined {
    return current?.landing?.neighbour === id ? current.landing.side : undefined;
  }, function rest(): undefined {});
}

// A finger has to rest first, or the page could not be scrolled any more.
export function startDrag(press: ReactPointerEvent, thing: Dragged, onLand: (landing: Landing) => void): void {
  if (press.button !== 0)
    return;

  const { clientX, clientY } = press;
  const byMouse: boolean = press.pointerType === 'mouse';
  const watch = new AbortController();
  const { signal } = watch;
  const hold = byMouse ? undefined : setTimeout(pickUp, REST);
  let cancelled: boolean = false;

  function pickUp(): void {
    follow(thing, clientX, clientY);
  }

  function finish(): void {
    clearTimeout(hold);
    watch.abort();
    set(undefined);
  }

  function move(event: PointerEvent): void {
    if (cancelled)
      return;

    const far: boolean = Math.hypot(event.clientX - clientX, event.clientY - clientY) > FAR;

    if (current !== undefined || (far && byMouse))
      follow(thing, event.clientX, event.clientY);
    else if (far)
      finish();
  }

  function release(): void {
    const landing = current?.landing;

    if (current !== undefined || cancelled)
      swallowClick();

    finish();

    if (landing !== undefined)
      onLand(landing);
  }

  // The press goes on after Escape and still ends in a click.
  function cancel(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || current === undefined)
      return;

    swallow(event);
    clearTimeout(hold);
    cancelled = true;
    set(undefined);
  }

  // A finger that rests on a link would otherwise bring up the menu of the browser.
  function keepMenuAway(event: Event): void {
    if (!byMouse || current !== undefined)
      event.preventDefault();
  }

  function keepPageStill(event: Event): void {
    if (current !== undefined)
      event.preventDefault();
  }

  addEventListener('pointermove', move, { signal });
  addEventListener('pointerup', release, { signal });
  addEventListener('pointercancel', finish, { signal });
  addEventListener('keydown', cancel, { signal, capture: true });
  addEventListener('contextmenu', keepMenuAway, { signal, capture: true });
  addEventListener('touchmove', keepPageStill, { signal, passive: false });
}

function follow(thing: Dragged, x: number, y: number): void {
  set({ thing, x, y, landing: findLanding(thing, x, y) });
}

function findLanding(thing: Dragged, x: number, y: number): Landing | undefined {
  const place = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-place]');
  const neighbour: string | undefined = place?.dataset.place;

  if (!place || neighbour === undefined || neighbour === thing.id)
    return undefined;

  const { top, height } = place.getBoundingClientRect();

  return { neighbour, side: y < top + height / 2 ? 'before' : 'after' };
}

function set(next: Drag | undefined): void {
  current = next;
  document.documentElement.toggleAttribute('data-dragging', next !== undefined);

  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  return function unsubscribe(): void {
    listeners.delete(listener);
  };
}

function swallow(event: Event): void {
  event.preventDefault();
  event.stopPropagation();
}

// The click that ends a drag must not open what lies under the pointer.
function swallowClick(): void {
  addEventListener('click', swallow, { capture: true, once: true });
  setTimeout(function stop(): void {
    removeEventListener('click', swallow, { capture: true });
  });
}
