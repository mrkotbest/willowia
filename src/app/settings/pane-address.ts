'use client';

import { useSearchParams } from 'next/navigation';
import type { PaneId } from './panes.ts';

const PARAMETER: string = 'settings';

// A page opened by its address has nothing of its own to go back to.
let openedHere: boolean = false;

// The pane the address asks for; none means the settings are closed. So Back closes them, and a link can lead into them.
export function useAskedPane(): string | undefined {
  return useSearchParams().get(PARAMETER) ?? undefined;
}

export function openPane(pane: PaneId): void {
  openedHere = true;
  window.history.pushState(null, '', addressOf(pane));
}

export function turnToPane(pane: PaneId): void {
  window.history.replaceState(null, '', addressOf(pane));
}

export function closePane(): void {
  if (openedHere) {
    openedHere = false;
    window.history.back();
  } else {
    window.history.replaceState(null, '', addressOf(undefined));
  }
}

function addressOf(pane: PaneId | undefined): string {
  const address = new URL(window.location.href);

  if (pane === undefined)
    address.searchParams.delete(PARAMETER);
  else
    address.searchParams.set(PARAMETER, pane);

  return address.toString();
}
