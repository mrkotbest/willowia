import { getSignInUrl } from '@workos-inc/authkit-nextjs';
import { redirect } from 'next/navigation';

// WorkOS sends people here from an invitation as well.
export async function GET(): Promise<never> {
  redirect(await getSignInUrl());
}
