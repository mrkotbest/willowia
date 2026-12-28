'use client';

import type { ComponentProps, ReactNode } from 'react';
import { useTexts } from '../texts/use-texts.ts';
import { Button } from './button.tsx';
import { DialogTitle } from './dialog-title.tsx';
import { Dialog } from './dialog.tsx';
import { Submit } from './submit.tsx';

interface Properties extends Pick<ComponentProps<typeof Dialog>, 'open' | 'onClose' | 'dismissible' | 'className'> {
  title: string;
  // The words of the main button.
  done: string;
  // Whether what has been entered is enough.
  complete: boolean;
  onDone: () => Promise<void>;
  children: ReactNode;
}

// Only the middle scrolls, so the title and the buttons stay in sight in the lowest window.
export function FormDialog({ title, done, complete, onDone, children, ...dialog }: Properties) {
  const { site } = useTexts();

  return (
    <Dialog {...dialog}>
      <form action={onDone} className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="shrink-0 p-4 pr-12">
          <DialogTitle>{title}</DialogTitle>
        </header>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-1 pb-4">{children}</div>
        <footer className="flex shrink-0 justify-end gap-2 border-t bg-muted/50 p-4 max-sm:flex-col-reverse max-sm:[reading-flow:flex-visual]">
          <Button kind="outline" onClick={dialog.onClose}>{site.cancel}</Button>
          <Submit complete={complete}>{done}</Submit>
        </footer>
      </form>
    </Dialog>
  );
}
