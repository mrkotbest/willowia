import type { CardChange } from '../../../books/card.ts';
import type { TextChange } from '../../../books/text.ts';
import { findText } from './draft.ts';
import type { Draft } from './draft.ts';
import { nameWords } from './parts.ts';
import { findSplice, joinWords, onlyWords } from './possible-words.ts';
import { hasRoom } from './room.ts';
import type { Traces } from './traces.ts';

export interface Message {
  content: string;
  // In bytes.
  size: number;
}

// Up to this size the words are sent whole, so that two such messages can be on their way at once.
const LARGEST_WHOLE: number = 30_000;

const ENCODER = new TextEncoder();

// A message that would be too large holds only what differs from the words the server has: those it had last or those of any message since.
// The words of the careful parts are sent like that in any case, as they must not go over what another computer has written by now.
export function toMessage(change: CardChange, careful: string[], known: Draft, traces: Traces, whole: boolean): Message {
  const cautious = shorten(change, known, traces, careful);
  const complete = measure(cautious);

  if (whole || (complete.size <= LARGEST_WHOLE && hasRoom(complete.size)))
    return complete;

  const short = measure(shorten(cautious, known, traces));

  return short.size < complete.size ? short : complete;
}

function measure(change: CardChange): Message {
  const content: string = JSON.stringify(change);

  return { content, size: ENCODER.encode(content).length };
}

// Puts in the place of whole words what makes them out of those that may be there, in some of the texts or in all.
function shorten(change: CardChange, known: Draft, traces: Traces, chosen?: string[]): CardChange {
  const texts = change.texts?.map(function shortenText(text): TextChange {
    if (typeof text.body !== 'string' || chosen?.includes(nameWords(text.id)) === false)
      return text;

    const last = onlyWords(findText(known, text.id)?.body ?? '');
    const since = traces.get(nameWords(text.id));

    return { ...text, body: findSplice(since ? joinWords(last, since) : last, text.body) };
  });

  return { ...change, texts };
}
