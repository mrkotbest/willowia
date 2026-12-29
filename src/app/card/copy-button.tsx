'use client';

import { CopyIcon } from 'lucide-react';
import { log } from '../../log.ts';
import { IconButton } from '../../parts/icon-button.tsx';
import { say, warn } from '../../parts/notify.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { cardWords } from './card-words.ts';
import type { Draft } from './saving/draft.ts';

// Puts the card on the clipboard as plain text, as it stands on the page.
export function CopyButton({ draft }: { draft: Draft }) {
  const { card } = useTexts();

  function copy(): void {
    // Where the browser has no clipboard the call throws before it can be refused.
    Promise.resolve().then(function write(): Promise<void> {
      return navigator.clipboard.writeText(cardWords(draft));
    }).then(function done(): void {
      say(card.copied);
    }, function refused(error: unknown): void {
      log.error('The card was not copied', error);
      warn(card.notCopied);
    });
  }

  return <IconButton icon={CopyIcon} name={card.copy} onClick={copy} />;
}
