'use client';

import { Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import type { TrashedBook } from '../../books/trash.ts';
import { IconButton } from '../../parts/icon-button.tsx';
import { useTexts } from '../../texts/use-texts.ts';
import { TrashSheet } from '../trash/trash-sheet.tsx';

const NONE: TrashedBook[] = [];

// The deleted books, behind a button at the top of the shelf, which waits for them.
export function ShelfTrash({ saved }: { saved?: TrashedBook[] }) {
  const { trash } = useTexts();
  const [open, setOpen] = useState<boolean>(false);

  function show(): void {
    setOpen(true);
  }

  function close(): void {
    setOpen(false);
  }

  return (
    <>
      <IconButton icon={Trash2Icon} name={trash.trash} waiting={saved === undefined} onClick={show} />
      <TrashSheet open={open} saved={saved ?? NONE} onClose={close} />
    </>
  );
}
