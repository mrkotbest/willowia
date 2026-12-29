'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';
import { createListeners } from '../parts/listeners.ts';

interface Address {
  path: string;
  search: string;
}

// Whether Back leads to the address before the change.
export type Step = 'push' | 'replace';

// The address as it was last changed here. Next.js is not told of it: told, it takes the next answer of the server for that
// of another page and asks again, and whatever is pressed meanwhile leaves the page standing still for good.
let changed: Address | undefined;

let guarded: boolean = false;

// Told once a step of the history has been taken back.
let folded: (() => void) | undefined;

const { listen, tell } = createListeners();

// What a parameter of the address says. It is followed at once, whatever the page is waiting for.
export function useParameter(name: string): string | undefined {
  const path: string = usePathname();
  const asked = useSearchParams();
  const own = useSyncExternalStore(listen, readChanged, readNothing);
  const parameters = own?.path === path ? new URLSearchParams(own.search) : asked;

  return parameters.get(name) ?? undefined;
}

export function changeParameter(name: string, value: string | undefined, step: Step): void {
  const { history } = window;
  const address = new URL(window.location.href);

  guard();

  if (value === undefined)
    address.searchParams.delete(name);
  else
    address.searchParams.set(name, value);

  // Next.js has put functions of its own in the place of those of the window, so they are taken from where all windows have them.
  if (step === 'push')
    History.prototype.pushState.call(history, history.state, '', address);
  else
    History.prototype.replaceState.call(history, history.state, '', address);

  follow();
}

// Takes back the step that a change has made and leaves the address as it is, so that the page is in the history only once.
export async function foldStep(): Promise<void> {
  return new Promise(function wait(done): void {
    folded = done;
    window.history.back();
  });
}

// Has to stand once on every page whose address is changed here.
export function useAddressUpkeep(): void {
  const path: string = usePathname();

  useEffect(function watch() {
    // Whether Next.js is on its way to another page.
    let leaving: boolean = false;

    // Another page is brought by Next.js, and so is this one while the other has not come yet.
    // Otherwise Back has only changed the address, of which Next.js is not told either.
    function goAlong(event: PopStateEvent): void {
      const returning: boolean = leaving;
      const done = folded;

      folded = undefined;
      leaving = window.location.pathname !== path;

      if (leaving) {
        done?.();

        return;
      }

      if (!returning)
        event.stopImmediatePropagation();

      guard();

      if (done !== undefined)
        History.prototype.replaceState.call(window.history, window.history.state, '', `${path}${changed?.search ?? ''}`);

      follow();
      done?.();
    }

    // While the event is caught, before Next.js hears of it.
    addEventListener('popstate', goAlong, { capture: true });

    return function leave(): void {
      removeEventListener('popstate', goAlong, { capture: true });
      changed = undefined;
    };
  }, [path]);
}

// Whenever Next.js has read the page again it writes the address it knows, and where that is another one it makes a new step of it,
// so that Back would lead to the same page. What it keeps with the address is let through, and the address stays as it is.
function guard(): void {
  if (guarded)
    return;

  const { history } = window;
  const push = history.pushState.bind(history);
  const replace = history.replaceState.bind(history);

  history.pushState = function pushState(data: unknown, unused: string, url?: string | URL | null): void {
    if (isChangedPage(url))
      History.prototype.replaceState.call(history, data, unused);
    else
      push(data, unused, url);
  };

  history.replaceState = function replaceState(data: unknown, unused: string, url?: string | URL | null): void {
    if (isChangedPage(url))
      History.prototype.replaceState.call(history, data, unused);
    else
      replace(data, unused, url);
  };

  guarded = true;
}

function isChangedPage(url: string | URL | null | undefined): boolean {
  const { href, pathname } = window.location;

  return changed?.path === pathname && new URL(url ?? href, href).pathname === pathname;
}

function follow(): void {
  changed = { path: window.location.pathname, search: window.location.search };
  tell();
}

function readChanged(): Address | undefined {
  return changed;
}

function readNothing(): undefined {
  return undefined;
}
