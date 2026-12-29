'use client';

import { cn } from 'cn';
import { CheckIcon, CircleAlertIcon, LoaderCircleIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { useTexts } from '../../texts/use-texts.ts';
import type { SavingState } from './saving/card-keeper.ts';

interface Heard {
  state: SavingState;
  // Whether saving has failed and nothing has been saved since.
  failed: boolean;
  // What a screen reader is told of it.
  words: string;
}

interface Sign {
  icon: LucideIcon | undefined;
  words: string;
}

// Tells how the card stands: saving, saved, or not saved.
export function SavingNote({ state }: { state: SavingState }) {
  const { card, site } = useTexts();
  const [heard, hear] = useState<Heard>({ state, failed: false, words: '' });
  const signs: Record<SavingState, Sign> = {
    untouched: { icon: undefined, words: '' },
    saving: { icon: LoaderCircleIcon, words: card.saving },
    saved: { icon: CheckIcon, words: card.saved },
    failed: { icon: CircleAlertIcon, words: site.notSaved },
  };
  const { icon: Icon, words } = signs[state];

  // Every save while one types would be read out, so only the one that follows a failure is. The failure itself is told by the strip.
  if (heard.state !== state) {
    const failed: boolean = state === 'failed' || (state === 'saving' && heard.failed);
    const told: string = state === 'saved' && heard.failed ? words : '';

    hear({ state, failed, words: told });
  }

  return (
    <>
      {Icon && (
        <span className={cn('flex items-center gap-1.5 px-1 text-xs text-muted-foreground', state === 'failed' && 'text-destructive')}>
          <Icon aria-hidden="true" className={cn('size-3.5', state === 'saving' && 'animate-spin')} />
          <span className="max-sm:sr-only">{words}</span>
        </span>
      )}
      <span role="status" aria-live="polite" className="sr-only">{heard.words}</span>
    </>
  );
}
