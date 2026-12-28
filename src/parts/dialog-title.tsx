'use client';

import { Dialog } from '@base-ui/react/dialog';

export function DialogTitle({ children }: { children: string }) {
  return <Dialog.Title className="truncate text-base font-medium tracking-normal">{children}</Dialog.Title>;
}
