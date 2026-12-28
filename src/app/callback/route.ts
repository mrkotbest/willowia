import { handleAuth } from '@workos-inc/authkit-nextjs';
import type { HandleAuthOptions } from '@workos-inc/authkit-nextjs';
import { getDatabase } from '../../database/database.ts';
import { log } from '../../log.ts';
import { enterAuthor } from '../../operations/authors.ts';
import { AUTOMATIC } from '../../settings/choices.ts';
import { readBrowserLanguage, readChosenLanguage, remember } from '../../settings/settings.ts';

type Success = Parameters<NonNullable<HandleAuthOptions['onSuccess']>>[0];
type Failure = Parameters<NonNullable<HandleAuthOptions['onError']>>[0];

export const GET = handleAuth({ returnPathname: '/books', onSuccess: enter, onError: refuse });

async function enter({ user }: Success): Promise<void> {
  const { chosenLanguage } = await enterAuthor(getDatabase(), user.id, { chosen: await readChosenLanguage(), browser: await readBrowserLanguage() });

  await remember('language', chosenLanguage ?? AUTOMATIC);
}

// The library reports its own error and leaves out the reason WorkOS gave.
function refuse({ request }: Failure): Response {
  log.error(`Signing in failed, WorkOS says ${JSON.stringify(request.nextUrl.searchParams.get('error'))}`);

  return new Response(null, { status: 303, headers: { Location: '/refused' } });
}
