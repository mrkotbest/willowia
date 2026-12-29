import { getDatabase } from '../../database/database.ts';
import { log } from '../../log.ts';
import { purgeTrash } from '../../operations/purge.ts';

// Every request has work of its own to do, so the build must not try to render this route.
export const dynamic = 'force-dynamic' as const;

const NO_STORE = { 'Cache-Control': 'no-store' };

// Vercel asks for it once a day. Anyone else may too: only what has had its time in the trash goes, and nothing is told.
export async function GET(): Promise<Response> {
  try {
    log.info(`Gone from the trash for good: ${await purgeTrash(getDatabase())}`);

    return new Response(null, { status: 204, headers: NO_STORE });
  } catch (error) {
    log.error('The trash was not purged', error);

    return new Response(null, { status: 500, headers: NO_STORE });
  }
}
