import { withAuth } from '@workos-inc/authkit-nextjs';

export interface Profile {
  // Not every way of signing in tells a name.
  name: string | undefined;
  email: string;
}

export async function readProfile(): Promise<Profile | undefined> {
  const { user } = await withAuth();

  if (user === null)
    return undefined;

  const name: string = [user.firstName, user.lastName].filter(Boolean).join(' ');

  return { name: name || undefined, email: user.email };
}
