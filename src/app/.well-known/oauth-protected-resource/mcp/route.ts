import { describeAccess } from '../../../../assistants/access.ts';

// The answer names the address it was asked at, so the build must not try to render it.
export const dynamic = 'force-dynamic' as const;

export function GET(request: Request): Response {
  return Response.json(describeAccess(request));
}
