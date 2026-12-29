'use client';

import { useRef } from 'react';
import { log } from '../../log.ts';
import { warn } from '../../parts/notify.ts';
import { announce } from '../../parts/other-windows.ts';
import { refocusAt } from '../../parts/refocus.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { useLeave } from '../use-leave.ts';
import type { Removable } from './removable.ts';
import { useTrash } from './use-trash.ts';

interface Next {
  address: string;
  // What takes the focus there.
  find: () => HTMLElement | null;
}

// Deletes the thing whose own page is open, and goes on to another page. Pressed again meanwhile, it does nothing.
export function useOpenRemoval(): (thing: Removable, next: Next) => void {
  const { site } = useTexts();
  const { remove } = useTrash();
  const leave = useLeave();
  const busy = useRef<boolean>(false);

  return function removeOpen(thing: Removable, { address, find }: Next): void {
    if (busy.current)
      return;

    const { pathname } = window.location;

    // An author who has gone elsewhere before the server answers stays there.
    async function goOn(): Promise<void> {
      if (window.location.pathname === pathname)
        await leave(address);
    }

    // Until the page has moved on, another press would delete it once more.
    busy.current = true;
    remove(thing, goOn).then(function done(): void {
      announce();
      refocusAt(address, find);
    }, function fail(error: unknown): void {
      log.error('What is open was not deleted', error);
      busy.current = false;
      warn(site.notSaved);
    });
  };
}
