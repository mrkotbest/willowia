import { withAuth } from '@workos-inc/authkit-nextjs';
import { getDatabase } from '../database/database.ts';
import { findAuthor } from '../operations/authors.ts';

// The author who is signed in, by the identifier every operation asks for.
export async function readAuthor(): Promise<string | undefined> {
  const { user } = await withAuth();

  return user === null ? undefined : findAuthor(getDatabase(), user.id);
}
