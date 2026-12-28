'use client';

import { Dialog } from '@base-ui/react/dialog';
import type { ReactNode } from 'react';

interface Properties {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

// Slides in from the left over the page.
export function Sheet({ open, title, onClose, children }: Properties) {
  function change(next: boolean): void {
    if (!next)
      onClose();
  }

  return (
    <Dialog.Root open={open} onOpenChange={change}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fading fixed inset-0 z-50 bg-black/10 backdrop-blur-xs [--fading:150ms]" />
        <Dialog.Popup className="sliding fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r bg-sidebar shadow-lg outline-none">
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
