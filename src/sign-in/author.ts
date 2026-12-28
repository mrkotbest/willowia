import { withAuth } from '@workos-inc/authkit-nextjs';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { getDatabase } from '../database/database.ts';
import { findAuthor } from '../operations/authors.ts';

// The author who is signed in, by the identifier every operation asks for. A page and what lies around it ask only once.
export const readAuthor = cache(async function read(): Promise<string | undefined> {
  const { user } = await withAuth();

  return user === null ? undefined : findAuthor(getDatabase(), user.id);
});

// Everyone else is shown the way in.
export async function requireAuthor(): Promise<string> {
  return await readAuthor() ?? redirect('/');
}
