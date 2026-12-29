'use client';

import { changeParameter, useParameter } from '../address-parameters.ts';
import type { PaneId } from './panes.ts';

const PARAMETER: string = 'settings';

// A page opened by its address has nothing of its own to go back to.
let openedHere: boolean = false;

// The pane the address asks for; none means the settings are closed. So Back closes them, and a link can lead into them.
export function useAskedPane(): string | undefined {
  return useParameter(PARAMETER);
}

export function openPane(pane: PaneId): void {
  openedHere = true;
  changeParameter(PARAMETER, pane, 'push');
}

export function turnToPane(pane: PaneId): void {
  changeParameter(PARAMETER, pane, 'replace');
}

export function closePane(): void {
  if (openedHere) {
    openedHere = false;
    window.history.back();
  } else {
    changeParameter(PARAMETER, undefined, 'replace');
  }
}
