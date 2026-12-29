'use client';

import { useSyncExternalStore } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import type { Side } from '../books/order.ts';
import { createListeners } from './listeners.ts';
import { scrollBoxUnder } from './scroll-box.ts';

interface Dragged {
  id: string;
  name: string;
  // The list it belongs to; it lands only on places of the same list.
  list: string;
}

export interface Landing {
  // The thing it would land beside.
  neighbour: string;
  side: Side;
  // The places stand side by side, so the thing lands by the left or right half of one and not by the upper or lower.
  across: boolean;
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

const changes = createListeners();

let current: Drag | undefined;

export function useDrag(): Drag | undefined {
  return useSyncExternalStore(changes.listen, function read(): Drag | undefined {
    return current;
  }, function rest(): undefined {});
}

// Where the dragged thing would land beside this one, so that only the places concerned are drawn again.
export function useLanding(id: string): Landing | undefined {
  return useSyncExternalStore(changes.listen, function read(): Landing | undefined {
    return current?.landing?.neighbour === id ? current.landing : undefined;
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
  let frame: number | undefined;

  function pickUp(): void {
    carry(clientX, clientY);
  }

  // A pointer that rests near an edge still has the box scrolling, so this runs by frames and not by movements.
  function scroll(): void {
    frame = undefined;

    if (current === undefined)
      return;

    if (scrollBoxUnder(current.x, current.y))
      follow(thing, current.x, current.y);

    frame = requestAnimationFrame(scroll);
  }

  function carry(x: number, y: number): void {
    follow(thing, x, y);
    frame ??= requestAnimationFrame(scroll);
  }

  function finish(): void {
    clearTimeout(hold);

    if (frame !== undefined)
      cancelAnimationFrame(frame);

    frame = undefined;
    watch.abort();
    set(undefined);
  }

  function move(event: PointerEvent): void {
    if (cancelled)
      return;

    const far: boolean = Math.hypot(event.clientX - clientX, event.clientY - clientY) > FAR;

    if (current !== undefined || (far && byMouse))
      carry(event.clientX, event.clientY);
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
  const landing = findLanding(thing, x, y);
  const before = current?.landing;
  const same: boolean = landing !== undefined && before !== undefined && landing.neighbour === before.neighbour && landing.side === before.side && landing.across === before.across;

  set({ thing, x, y, landing: same ? before : landing });
}

function findLanding(thing: Dragged, x: number, y: number): Landing | undefined {
  const place = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-place]');
  const neighbour: string | undefined = place?.dataset.place;

  if (!place || neighbour === undefined || neighbour === thing.id || place.dataset.list !== thing.list)
    return undefined;

  const { top, left, height, width } = place.getBoundingClientRect();
  const across: boolean = standSideBySide(place);
  const before: boolean = across ? x < left + width / 2 : y < top + height / 2;

  return { neighbour, side: before ? 'before' : 'after', across };
}

// The places of a grid with one column lie one under another, as those of a list do.
function standSideBySide(place: HTMLElement): boolean {
  const columns: string = place.parentElement ? getComputedStyle(place.parentElement).gridTemplateColumns : '';

  return columns.split(' ').length > 1;
}

function set(next: Drag | undefined): void {
  current = next;
  document.documentElement.toggleAttribute('data-dragging', next !== undefined);

  changes.tell();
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
