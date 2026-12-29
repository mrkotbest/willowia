'use client';

import { Dialog } from '@base-ui/react/dialog';
import { Trash2Icon, XIcon } from 'lucide-react';
import { without } from '../../books/by-id.ts';
import type { Trashed } from '../../books/trash.ts';
import { DialogTitle } from '../../parts/dialog-title.tsx';
import { EmptyNote } from '../../parts/empty-note.tsx';
import { IconButton } from '../../parts/icon-button.tsx';
import { Sheet } from '../../parts/sheet.tsx';
import { useKept } from '../../parts/use-kept.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { TrashList } from './trash-list.tsx';
import { useTrash } from './use-trash.ts';

interface Properties {
  open: boolean;
  // The book it belongs to; the trash of the shelf holds books, and each stands in itself.
  book?: string;
  saved: Trashed[];
  onClose: () => void;
}

// What was deleted in one place, the last first, each with a way back.
export function TrashSheet({ open, book, saved, onClose }: Properties) {
  const { site, trash } = useTexts();
  const { restore } = useTrash();
  const [things, change] = useKept(saved, site.notSaved);

  function takeBack(thing: Trashed): void {
    change(function predict(current) {
      return without(current, thing.id);
    }, function keep() {
      return restore({ ...thing, book: book ?? thing.id });
    });
  }

  return (
    <Sheet open={open} side="right" onClose={onClose} className="w-3/4 bg-popover text-popover-foreground sm:max-w-md">
      <header className="flex flex-col gap-1 p-4 pr-12 pointer-coarse:pr-14">
        <DialogTitle>{trash.trash}</DialogTitle>
        <Dialog.Description className="text-sm text-muted-foreground">{trash.lead}</Dialog.Description>
      </header>
      {things.length === 0 ? <EmptyNote icon={Trash2Icon} title={trash.empty} /> : <TrashList things={things} onTakeBack={takeBack} />}
      <Dialog.Close render={<IconButton icon={XIcon} name={site.close} size="smallIcon" className="absolute top-3 right-3" />} />
    </Sheet>
  );
}
