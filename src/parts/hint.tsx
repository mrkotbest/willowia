'use client';

import { Popover } from '@base-ui/react/popover';
import { cn } from 'cn';
import { CircleHelpIcon } from 'lucide-react';
import { useTexts } from '../texts/use-texts.ts';
import { popupLook } from './popup-look.ts';
import { useReady } from './use-ready.ts';

// How long the pointer rests on the mark before the words open, in milliseconds.
const REST: number = 200;

// A sentence behind a question mark, for what a name alone does not explain.
export function Hint({ words }: { words: string }) {
  const { site } = useTexts();
  const ready: boolean = useReady();

  return (
    <Popover.Root>
      <Popover.Trigger openOnHover delay={REST} closeDelay={0} disabled={!ready} aria-label={site.hint} className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none pointer-coarse:relative pointer-coarse:after:absolute pointer-coarse:after:-inset-2.25">
        <CircleHelpIcon aria-hidden="true" className="size-3.5" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="top" sideOffset={4} className="z-60">
          <Popover.Popup aria-label={site.hint} className={cn(popupLook, 'w-max max-w-64 px-3 py-2 text-sm')}>
            <Popover.Description>{words}</Popover.Description>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
