'use client';

import { useSyncExternalStore } from 'react';
import { createListeners } from '../parts/listeners.ts';

const { listen, tell } = createListeners();

// Whether something was written here since the pages of this window were read. The card it was written on shows it already.
let ahead: boolean = false;

// Whether the server may hold something that no page of this window shows.
let behind: boolean = false;

// Whether the pages of this window have to be read again. While the author writes, only what was written elsewhere counts.
export function useOutdated(writing: boolean): boolean {
  return useSyncExternalStore(listen, function look(): boolean {
    return behind || (ahead && !writing);
  }, isNever);
}

export function noteAhead(): void {
  ahead = true;
  tell();
}

export function noteBehind(): void {
  behind = true;
  tell();
}

export function noteRead(): void {
  ahead = false;
  behind = false;
  tell();
}

function isNever(): boolean {
  return false;
}
