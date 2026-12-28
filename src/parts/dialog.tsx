'use client';

import { Dialog as Base } from '@base-ui/react/dialog';
import { cn } from 'cn';
import { XIcon } from 'lucide-react';
import type { ReactNode, RefObject } from 'react';
import { IconButton } from './icon-button.tsx';

interface Properties {
  open: boolean;
  title: string;
  // The name of the cross.
  close: string;
  onClose: () => void;
  // Takes the focus back, also when the dialog was opened by its address.
  opener: RefObject<HTMLElement | null>;
  // Stands beside the title and the content; on a phone above them, where it says what the title says.
  aside: ReactNode;
  className?: string;
  children: ReactNode;
}

// Only the content scrolls: the title, what stands aside and the cross stay in sight.
export function Dialog({ open, title, close, onClose, opener, aside, className, children }: Properties) {
  function change(next: boolean): void {
    if (!next)
      onClose();
  }

  return (
    <Base.Root open={open} onOpenChange={change}>
      <Base.Portal>
        <Base.Backdrop className="fading fixed inset-0 z-50 bg-black/10 backdrop-blur-xs" />
        <Base.Popup finalFocus={opener} className={cn('growing fixed top-1/2 left-1/2 z-50 flex max-h-[85dvh] w-[calc(100%-2rem)] -translate-1/2 overflow-hidden rounded-xl bg-popover text-sm text-popover-foreground ring-1 ring-foreground/10 outline-none', className)}>
          {aside}
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <header className="flex h-11 shrink-0 items-center border-b pr-12 pl-6 max-sm:sr-only">
              <Base.Title className="truncate text-base font-medium tracking-normal">{title}</Base.Title>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">{children}</div>
          </div>
          <Base.Close render={<IconButton icon={XIcon} name={close} size="smallIcon" className="absolute top-2 right-2" />} />
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  );
}
