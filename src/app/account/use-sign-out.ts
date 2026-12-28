'use client';

import { unstable_rethrow } from 'next/navigation';
import { log } from '../../log.ts';
import { warn } from '../../parts/notify.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { leave } from '../actions.ts';

// The way out of the account. When it does not work, the author stays where they are and is told so.
export function useSignOut(): () => Promise<void> {
  const { settings } = useTexts();

  async function signOut(): Promise<void> {
    try {
      await leave();
    } catch (error) {
      // The way to the sign-in service comes as an error too.
      unstable_rethrow(error);
      log.error('Signing out failed', error);
      warn(settings.notSignedOut);
    }
  }

  return signOut;
}
