import type { CardChange } from '../../../../../../books/card.ts';
import { getDatabase } from '../../../../../../database/database.ts';
import { log } from '../../../../../../log.ts';
import { changeCard } from '../../../../../../operations/change-card.ts';
import { MissingBook } from '../../../../../../operations/missing-book.ts';
import { MissingCard } from '../../../../../../operations/missing-card.ts';
import { MissingText } from '../../../../../../operations/missing-text.ts';
import { Refusal } from '../../../../../../operations/refusal.ts';
import { StaleText } from '../../../../../../operations/stale-text.ts';
import { readAuthor } from '../../../../../../sign-in/author.ts';

interface Context {
  params: Promise<{ id: string; card: string }>;
}

// Answers differ per request, so the build must not try to render this route.
export const dynamic = 'force-dynamic' as const;

const NO_STORE = { 'Cache-Control': 'no-store' };

// The way a card is saved from a page that is being closed, which an action of Next.js cannot do. See ADR-0009.
export async function POST(request: Request, { params }: Context): Promise<Response> {
  if (isForeign(request)) {
    log.info(`A change of a card came from ${request.headers.get('Origin')} and was refused`);

    return refuse('This request does not come from this site', 403);
  }

  try {
    const author: string | undefined = await readAuthor();

    if (author === undefined)
      return refuse('Sign in to write', 401);

    const change: unknown = await request.json().catch(function fail(error: unknown): undefined {
      log.info(`The body of a change of a card is no JSON: ${String(error)}`);

      return undefined;
    });

    if (change === undefined)
      return refuse('The body has to be JSON', 400);

    const { id, card } = await params;
    const revision: number = await changeCard(getDatabase(), author, id, card, change as CardChange);

    return Response.json({ revision }, { headers: NO_STORE });
  } catch (error) {
    if (error instanceof Refusal) {
      log.info(`A change of a card was refused: ${error.message}`);

      return refuse(error.message, statusOf(error), error instanceof StaleText ? error.texts : undefined);
    }

    log.error('A card could not be saved', error);

    return refuse('The card could not be saved', 500);
  }
}

function isForeign(request: Request): boolean {
  const origin: string | null = request.headers.get('Origin');

  if (origin === null)
    return false;

  try {
    return new URL(origin).host !== request.headers.get('Host');
  } catch (error) {
    log.info(`A change of a card came with an origin that is no address: ${String(error)}`);

    return true;
  }
}

function statusOf(refusal: Refusal): number {
  if (refusal instanceof StaleText)
    return 409;

  if (refusal instanceof MissingBook || refusal instanceof MissingCard || refusal instanceof MissingText)
    return 404;

  return 422;
}

// The texts are those whose words are others than the change was made for.
function refuse(error: string, status: number, texts?: string[]): Response {
  return Response.json({ error, texts }, { status, headers: NO_STORE });
}
