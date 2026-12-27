import { createMcpHandler, originValidationResponse } from '@modelcontextprotocol/server';
import { admit } from '../../assistants/access.ts';
import { createServer } from '../../assistants/server.ts';
import { log } from '../../log.ts';

const handler = createMcpHandler(createServer, { onerror: report });

async function answer(request: Request): Promise<Response> {
  const foreign = originValidationResponse(request, [new URL(request.url).hostname]);

  if (foreign !== undefined)
    return foreign;

  const access = await admit(request);

  if (access instanceof Response)
    return access;

  return handler.fetch(request, { authInfo: access });
}

function report(error: Error): void {
  log.error('A request of an assistant failed', error);
}

export { answer as DELETE, answer as GET, answer as POST };
