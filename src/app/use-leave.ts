'use client';

import { useRouter } from 'next/navigation';
import { joinSteps } from './settings/pane-address.ts';

// For a page whose thing was deleted: leads on to another one in its place, so that Back does not lead to where nothing is.
export function useLeave(): (address: string) => Promise<void> {
  const router = useRouter();

  return async function leave(address: string): Promise<void> {
    const { pathname } = window.location;

    await joinSteps();

    if (window.location.pathname === pathname)
      router.replace(address);
  };
}
