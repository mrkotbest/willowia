import { createMcpHandler, originValidationResponse } from '@modelcontextprotocol/server';
import { admit } from '../../assistants/access.ts';
import { createServer } from '../../assistants/server.ts';
import { log } from '../../log.ts';

// The sites of assistants, in case one of them names its own as the origin of a request. Any other has no business here.
const ORIGINS: string[] = ['chatgpt.com', 'claude.ai', 'claude.com'];

const handler = createMcpHandler(createServer, { onerror: report });

async function answer(request: Request): Promise<Response> {
  const foreign = originValidationResponse(request, [new URL(request.url).hostname, ...ORIGINS]);

  if (foreign !== undefined) {
    log.info(`A request to the endpoint for assistants came from ${request.headers.get('Origin')} and was refused`);

    return foreign;
  }

  const access = await admit(request);

  if (access instanceof Response)
    return access;

  return handler.fetch(request, { authInfo: access });
}

function report(error: Error): void {
  log.error('A request of an assistant failed', error);
}

export { answer as DELETE, answer as GET, answer as POST };
