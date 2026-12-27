import { authkitProxy } from '@workos-inc/authkit-nextjs';
import type { NextFetchEvent, NextMiddleware, NextRequest } from 'next/server';
import { requireWorkOS } from './sign-in/environment.ts';

// Only here is a session checked and renewed. A path left out has no signed-in author, and neither have its actions.
// Assistants have no session: they bring a permission, which the endpoint checks itself.
export const config = { matcher: ['/((?!_next/static|_next/image|health$|mcp$|\\.well-known/).*)'] };

export default function proxy(request: NextRequest, event: NextFetchEvent): ReturnType<NextMiddleware> {
  requireWorkOS(process.env);

  // Every preview has an address of its own, so the way back is taken from the request.
  const redirectUri: string = new URL('/callback', request.nextUrl.origin).toString();

  return authkitProxy({ redirectUri })(request, event);
}
