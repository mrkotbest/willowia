'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';
import { createListeners } from '../../parts/listeners.ts';
import { changeParameter, foldStep, useParameter } from '../address-parameters.ts';
import type { PaneId } from './panes.ts';

// A pane that stays open while another page comes in the place of this one.
interface Carried {
  path: string;
  pane: string;
}

const PARAMETER: string = 'settings';

// A page opened by its address has nothing of its own to go back to.
let openedHere: boolean = false;

let carried: Carried | undefined;

const { listen, tell } = createListeners();

// The pane the address asks for; none means the settings are closed. So Back closes them, and a link can lead into them.
export function useAskedPane(): string | undefined {
  const path: string = usePathname();
  const asked: string | undefined = useParameter(PARAMETER);
  const coming = useSyncExternalStore(listen, readCarried, readNothing);

  useEffect(function arrive(): void {
    if (carried?.path === path)
      addStep(carried.pane);

    carry(undefined);
  }, [path]);

  return asked ?? (coming?.path === path ? coming.pane : undefined);
}

export function openPane(pane: PaneId): void {
  addStep(pane);
}

export function turnToPane(pane: PaneId): void {
  changeParameter(PARAMETER, pane, 'replace');

  if (carried !== undefined)
    carry({ ...carried, pane });
}

// Keeps the settings open, if they are, over the page that is about to come. There they are a step of their own again,
// and Next.js does not know of them, so that they can still be closed while the page is on its way.
export function carryPane(path: string): void {
  const pane: string | null = readPane();

  carry(pane === null ? undefined : { path, pane });
}

// For a page that another one is about to replace. The settings open over it are a step of their own in the history,
// and with only that one replaced Back would still lead to the page.
export async function joinSteps(): Promise<void> {
  if (!openedHere || readPane() === null)
    return;

  openedHere = false;
  await foldStep();
}

export function closePane(): void {
  carry(undefined);

  if (openedHere) {
    openedHere = false;
    window.history.back();
  } else {
    changeParameter(PARAMETER, undefined, 'replace');
  }
}

function addStep(pane: string): void {
  openedHere = true;
  changeParameter(PARAMETER, pane, 'push');
}

function readPane(): string | null {
  return new URLSearchParams(window.location.search).get(PARAMETER);
}

function carry(wanted: Carried | undefined): void {
  carried = wanted;
  tell();
}

function readCarried(): Carried | undefined {
  return carried;
}

function readNothing(): undefined {
  return undefined;
}
