import { getDatabase } from '../../database/database.ts';
import { log } from '../../log.ts';
import { checkHealth } from '../../operations/health.ts';

// Answers differ per request, so the build must not try to render this route.
export const dynamic = 'force-dynamic' as const;

const NO_STORE = { 'Cache-Control': 'no-store' };

export async function GET(): Promise<Response> {
  try {
    return Response.json(await checkHealth(getDatabase()), { headers: NO_STORE });
  } catch (error) {
    log.error('Health check failed', error);

    return Response.json({ error: 'database unavailable' }, { status: 503, headers: NO_STORE });
  }
}
