import { describeAccess } from '../../../../assistants/access.ts';

export function GET(request: Request): Response {
  return Response.json(describeAccess(request));
}
