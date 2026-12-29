'use client';

import { Dialog } from '@base-ui/react/dialog';
import { cn } from 'cn';
import type { ReactNode } from 'react';

interface Properties {
  open: boolean;
  side: 'left' | 'right';
  onClose: () => void;
  className?: string;
  children: ReactNode;
}

const SIDES: Record<Properties['side'], string> = {
  left: 'left-0 border-r [--from:-2.5rem]',
  right: 'right-0 border-l [--from:2.5rem]',
};

// Slides in from a side over the page. The title belongs to what is in it.
export function Sheet({ open, side, onClose, className, children }: Properties) {
  function change(next: boolean): void {
    if (!next)
      onClose();
  }

  return (
    <Dialog.Root open={open} onOpenChange={change}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fading fixed inset-0 z-50 bg-black/10 backdrop-blur-xs [--fading:150ms]" />
        <Dialog.Popup className={cn('sliding fixed inset-y-0 z-50 flex flex-col shadow-lg outline-none', SIDES[side], className)}>{children}</Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
