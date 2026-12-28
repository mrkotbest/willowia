'use client';

import { useSearchParams } from 'next/navigation';
import { useRef } from 'react';
import { isPane } from './panes.ts';
import type { Pane } from './panes.ts';

const PARAMETER: string = 'settings';

interface Address {
  // The pane the address asks for; none means the settings are closed.
  asked: Pane | undefined;
  open: () => void;
  turnTo: (pane: Pane) => void;
  close: () => void;
}

// The address says which pane is open, so Back closes the settings and a link can lead into them.
export function usePane(): Address {
  const asked: string | null = useSearchParams().get(PARAMETER);
  // A page opened by its address has nothing of its own to go back to.
  const openedHere = useRef<boolean>(false);

  function open(): void {
    openedHere.current = true;
    window.history.pushState(null, '', addressOf('look'));
  }

  function turnTo(pane: Pane): void {
    window.history.replaceState(null, '', addressOf(pane));
  }

  function close(): void {
    if (openedHere.current) {
      openedHere.current = false;
      window.history.back();
    } else {
      window.history.replaceState(null, '', addressOf(undefined));
    }
  }

  return { asked: asked === null ? undefined : nameOf(asked), open, turnTo, close };
}

function nameOf(asked: string): Pane {
  return isPane(asked) ? asked : 'look';
}

function addressOf(pane: Pane | undefined): string {
  const address = new URL(window.location.href);

  if (pane === undefined)
    address.searchParams.delete(PARAMETER);
  else
    address.searchParams.set(PARAMETER, pane);

  return address.toString();
}
