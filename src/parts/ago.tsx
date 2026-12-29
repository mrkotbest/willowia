'use client';

import { cn } from 'cn';
import { useSyncExternalStore } from 'react';
import { ago } from '../texts/ago.ts';
import { fill } from '../texts/fill.ts';
import { useTexts } from '../texts/use-texts.ts';

interface Properties {
  time: Date;
  // The words around it, with a place for it.
  words?: string;
  // Shows the line over as many lines as it needs, where it is cut by default.
  wrap?: boolean;
}

// The server does not know the calendar of whoever reads the page, so only the browser says how long ago it was.
export function Ago({ time, words = '{when}', wrap = false }: Properties) {
  const { language } = useTexts();
  const when: string = useSyncExternalStore(subscribe, function tell(): string {
    return ago(time, new Date(), language);
  }, stayQuiet);

  return <time dateTime={time.toISOString()} className={cn('block min-h-lh', !wrap && 'truncate')}>{when !== '' && fill(words, { when })}</time>;
}

function subscribe(): () => void {
  return function unsubscribe(): void {};
}

function stayQuiet(): string {
  return '';
}
