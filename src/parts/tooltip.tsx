'use client';

import { Tooltip as Base } from '@base-ui/react/tooltip';
import type { ReactElement } from 'react';

interface Properties {
  words: string;
  // The windows in which the control shows its words itself, as a media query.
  needless?: string;
  children: ReactElement;
}

// Names a control that has no words of its own; a screen reader takes the same name from the control.
export function Tooltip({ words, needless, children }: Properties) {
  // One that opened unseen would still take the first press of Escape.
  function decide(open: boolean, details: Base.Root.ChangeEventDetails): void {
    if (open && needless !== undefined && matchMedia(needless).matches)
      details.cancel();
  }

  return (
    <Base.Root onOpenChange={decide}>
      <Base.Trigger render={children} />
      <Base.Portal>
        <Base.Positioner side="bottom" sideOffset={8} className="z-60">
          <Base.Popup className="growing max-w-xs rounded-md bg-foreground px-3 py-1.5 text-xs text-background">
            {words}
            <Base.Arrow className="size-2.5 rotate-45 rounded-[2px] bg-foreground data-[side=bottom]:-top-1 data-[side=top]:-bottom-1" />
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}
