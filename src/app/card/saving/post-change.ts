import { addressOfCard } from '../../cards/card-address.ts';
import { Refused } from './refused.ts';
import { SignedOut } from './signed-out.ts';
import { StaleWords } from './stale-words.ts';

const STALE: number = 409;
const SIGNED_OUT: number = 401;

// From here on the server has failed and does not say whether the change was written.
const FAILED: number = 500;

// A connection lost without a word keeps a request for minutes, and what follows waits for it. In milliseconds.
const LONGEST_ANSWER: number = 20_000;

// Gives the revision of the card with the change in it. The browser finishes sending a lasting message after the page is gone.
export async function postChange(book: string, card: string, content: string, lasting: boolean): Promise<number> {
  const limit = new AbortController();
  const timer = setTimeout(function giveUp(): void {
    limit.abort(new Error('The server has not answered'));
  }, LONGEST_ANSWER);

  try {
    const response = await fetch(`${addressOfCard(book, card)}/changes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: content,
      keepalive: lasting,
      // The way to the sign-in would otherwise look like an answer.
      redirect: 'error',
      signal: limit.signal,
    });

    if (response.status === STALE) {
      const { texts } = await response.json() as { texts: string[] };

      throw new StaleWords(texts);
    }

    if (response.status === SIGNED_OUT)
      throw new SignedOut();

    if (!response.ok) {
      const reason: string = `The server answered ${response.status}`;

      throw response.status < FAILED ? new Refused(reason) : new Error(reason);
    }

    const { revision } = await response.json() as { revision: number };

    return revision;
  } finally {
    clearTimeout(timer);
  }
}
