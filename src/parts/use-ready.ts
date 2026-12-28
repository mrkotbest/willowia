'use client';

import { useSyncExternalStore } from 'react';

// Before the page has its scripts a press would go unnoticed, so until then nothing can be pressed.
export function useReady(): boolean {
  return useSyncExternalStore(subscribe, isInBrowser, isOnServer);
}

function subscribe(): () => void {
  return function unsubscribe(): void {};
}

function isInBrowser(): boolean {
  return true;
}

function isOnServer(): boolean {
  return false;
}
