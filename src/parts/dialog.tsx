'use client';

import { Dialog as Base } from '@base-ui/react/dialog';
import { cn } from 'cn';
import { XIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTexts } from '../texts/use-texts.ts';
import { IconButton } from './icon-button.tsx';

interface Properties {
  open: boolean;
  onClose: () => void;
  // Whether a press outside closes it: it never throws away what was typed or chosen.
  dismissible?: boolean;
  // Takes the focus back where what opened the dialog is gone by then.
  home?: () => HTMLElement | null | undefined;
  className?: string;
  children: ReactNode;
}

// The window itself with its cross. The title belongs to what is in it, and whatever scrolls there does so by itself.
export function Dialog({ open, onClose, dismissible = true, home, className, children }: Properties) {
  const { site } = useTexts();

  function change(next: boolean): void {
    if (!next)
      onClose();
  }

  function returnFocus(): HTMLElement | true {
    return home?.() ?? true;
  }

  return (
    <Base.Root open={open} onOpenChange={change} disablePointerDismissal={!dismissible}>
      <Base.Portal>
        <Base.Backdrop className="fading fixed inset-0 z-50 bg-black/10 backdrop-blur-xs" />
        <Base.Popup finalFocus={returnFocus} className={cn('growing fixed top-1/2 left-1/2 z-50 flex max-h-[85dvh] w-[calc(100%-2rem)] -translate-1/2 overflow-hidden rounded-xl bg-popover text-sm text-popover-foreground ring-1 ring-foreground/10 outline-none', className)}>
          {children}
          <Base.Close render={<IconButton icon={XIcon} name={site.close} size="smallIcon" className="absolute top-2 right-2" />} />
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  );
}
