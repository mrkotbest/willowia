import { authkitProxy } from '@workos-inc/authkit-nextjs';
import type { NextFetchEvent, NextMiddleware, NextRequest } from 'next/server';
import { requireWorkOS } from './sign-in/environment.ts';

// Only here is a session checked and renewed, and one that a visitor made up in the headers thrown away.
// So only what never draws a page is left out. Assistants bring a permission, which the endpoint checks itself.
export const config = { matcher: ['/((?!_next/static/|_next/image$|health$|purge$|mcp$|\\.well-known/oauth-protected-resource/mcp$).*)'] };

export default function proxy(request: NextRequest, event: NextFetchEvent): ReturnType<NextMiddleware> {
  requireWorkOS(process.env);

  // Every preview has an address of its own, so the way back is taken from the request.
  const redirectUri: string = new URL('/callback', request.nextUrl.origin).toString();

  return authkitProxy({ redirectUri })(request, event);
}
