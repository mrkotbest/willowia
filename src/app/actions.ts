'use server';

import { signOut } from '@workos-inc/authkit-nextjs';
import { AUTOMATIC, NO_BOOK } from '../settings/choices.ts';
import { remember } from '../settings/settings.ts';

export async function leave(): Promise<void> {
  // The next person to sign in here has a language and books of their own.
  await remember('language', AUTOMATIC);
  await remember('book', NO_BOOK);
  await signOut();
}
