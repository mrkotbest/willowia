'use client';

import { useSyncExternalStore } from 'react';
import { ago } from '../texts/ago.ts';
import { fill } from '../texts/fill.ts';
import { useTexts } from '../texts/use-texts.ts';

interface Properties {
  time: Date;
  // The words around it, with a place for it.
  words?: string;
}

// The server does not know the calendar of whoever reads the page, so only the browser says how long ago it was.
export function Ago({ time, words = '{when}' }: Properties) {
  const { language } = useTexts();
  const when: string = useSyncExternalStore(subscribe, function tell(): string {
    return ago(time, new Date(), language);
  }, stayQuiet);

  return <time dateTime={time.toISOString()} className="block min-h-lh truncate">{when !== '' && fill(words, { when })}</time>;
}

function subscribe(): () => void {
  return function unsubscribe(): void {};
}

function stayQuiet(): string {
  return '';
}
