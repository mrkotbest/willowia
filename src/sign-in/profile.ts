import { withAuth } from '@workos-inc/authkit-nextjs';
import { redirect } from 'next/navigation';

export interface Profile {
  // Not every way of signing in tells a name.
  name: string | undefined;
  email: string;
}

export async function requireProfile(): Promise<Profile> {
  const { user } = await withAuth();

  if (user === null)
    redirect('/');

  const name: string = [user.firstName, user.lastName].filter(Boolean).join(' ');

  return { name: name || undefined, email: user.email };
}
