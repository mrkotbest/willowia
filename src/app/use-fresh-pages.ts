'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useEffectEvent } from 'react';
import { log } from '../log.ts';
import { listenToWindows } from '../parts/other-windows.ts';
import { useAllSaved } from './card/saving/keepers.ts';
import { useWriting } from './card/writing-address.ts';
import { noteBehind, noteRead, useOutdated } from './outdated.ts';

// How long the last words of a page that was loaded again can be on their way, in milliseconds.
const ON_THEIR_WAY: number = 2000;

// Whether this page was looked at again after it had been loaded again.
let checked: boolean = false;

// Reads the open page again when it shows less than the server has. Next.js loads a page anew when it cannot read it,
// and what is not saved by then would go with it, so that comes first.
export function useFreshPages(): void {
  const router = useRouter();
  const { card } = useParams<{ card?: string }>();
  const writing: boolean = useWriting();
  const outdated: boolean = useOutdated(writing);
  const saved: boolean = useAllSaved();

  // The last message of the page before this one may have been written after this one was read.
  const checkOnce = useEffectEvent(function checkOnce(): void {
    if (checked || card === undefined || !wasLoadedAgain())
      return;

    checked = true;
    noteBehind();
    setTimeout(noteBehind, ON_THEIR_WAY);
  });

  useEffect(function begin(): void {
    checkOnce();
  }, []);

  useEffect(function catchUp(): void {
    if (!outdated || !saved)
      return;

    noteRead();
    router.refresh();
  }, [router, outdated, saved]);

  useEffect(function watch() {
    const stop = listenToWindows(noteInSight);

    document.addEventListener('visibilitychange', look);
    addEventListener('online', look);

    return function leave(): void {
      stop();
      document.removeEventListener('visibilitychange', look);
      removeEventListener('online', look);
    };
  }, []);
}

// A window out of sight waits until it is seen again.
function noteInSight(): void {
  if (document.visibilityState === 'visible')
    noteBehind();
}

// A window may have missed an announcement while it was out of sight, and another computer sends none.
function look(): void {
  if (document.visibilityState === 'visible')
    void askServer();
}

// Next.js loads a page anew when it cannot read it, which without a connection would leave nothing of it,
// so the server is asked first.
async function askServer(): Promise<void> {
  try {
    const response = await fetch('/health', { cache: 'no-store' });

    if (response.ok)
      noteBehind();
  } catch (error) {
    log.info(`The server cannot be reached: ${String(error)}`);
  }
}

function wasLoadedAgain(): boolean {
  return performance.getEntriesByType('navigation').some(function isReload(entry): boolean {
    return entry instanceof PerformanceNavigationTiming && entry.type === 'reload';
  });
}
