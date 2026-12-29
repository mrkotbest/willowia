'use client';

import { useSyncExternalStore } from 'react';
import { createListeners } from '../../../parts/listeners.ts';
import { announce } from '../../../parts/other-windows.ts';
import { noteAhead, noteBehind } from '../../outdated.ts';
import { CardKeeper } from './card-keeper.ts';
import type { News } from './card-keeper.ts';
import type { OpenCard } from './draft.ts';
import { hasRoom } from './room.ts';

// Why something the author wrote is not saved.
export type Failure = 'unsaved' | 'signedOut';

const keepers = new Map<string, CardKeeper>();

const { listen, tell } = createListeners();

let watched: boolean = false;

// The card as the author left it, if the server does not have all of it yet.
export function openKeeper(book: string, card: OpenCard): CardKeeper {
  // One server draws the pages of every author, and holds nothing for any of them.
  if (typeof window === 'undefined')
    return new CardKeeper(book, card, function ignore(): void {});

  const known = keepers.get(card.id);

  if (known !== undefined)
    return known;

  const keeper = new CardKeeper(book, card, function note(news: News): void {
    if (keeper.isDone())
      keepers.delete(card.id);
    else
      keepers.set(card.id, keeper);

    if (news !== 'changed') {
      noteAhead();
      announce();
    }

    if (news === 'behind')
      noteBehind();

    tell();
  });

  keepers.set(card.id, keeper);
  watchPage();

  return keeper;
}

// Whether something the author wrote could not be saved, on this page or on one she has left.
export function useFailure(): Failure | undefined {
  return useSyncExternalStore(listen, findFailure, findNone);
}

// Whether the server has everything that was written in this window.
export function useAllSaved(): boolean {
  return useSyncExternalStore(listen, isAllSaved, isAllSaved);
}

// Whether something would be lost if the page were closed now. What waits on all cards has to go through the same room.
export function isAtRisk(): boolean {
  let waiting: number = 0;

  for (const keeper of keepers.values()) {
    if (keeper.isAtRisk())
      return true;

    waiting += keeper.measureWaiting();
  }

  return waiting > 0 && !hasRoom(waiting);
}

export function saveAgain(): void {
  for (const keeper of keepers.values()) {
    keeper.saveAgain();
  }
}

function isAllSaved(): boolean {
  return [...keepers.values()].every(function isSaved(keeper): boolean {
    return keeper.isSaved();
  });
}

function findFailure(): Failure | undefined {
  let failure: Failure | undefined;

  for (const keeper of keepers.values()) {
    if (keeper.isSignedOut())
      return 'signedOut';

    if (keeper.hasFailed())
      failure = 'unsaved';
  }

  return failure;
}

function findNone(): undefined {
  return undefined;
}

function watchPage(): void {
  if (watched)
    return;

  watched = true;
  addEventListener('online', saveAgain);
  addEventListener('beforeunload', askBeforeLoss);
  addEventListener('pagehide', saveAtOnce);
  document.addEventListener('visibilitychange', function look(): void {
    if (document.visibilityState === 'hidden')
      saveAtOnce();
    else
      saveAgain();
  });
}

// A page that is out of sight can be thrown away without another word.
function saveAtOnce(): void {
  for (const keeper of keepers.values()) {
    keeper.send(true);
  }
}

function askBeforeLoss(event: BeforeUnloadEvent): void {
  if (isAtRisk())
    event.preventDefault();
}
