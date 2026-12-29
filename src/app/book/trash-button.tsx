'use client';

import { Trash2Icon } from 'lucide-react';
import { Button } from '../../parts/button.tsx';
import { useReady } from '../../parts/use-ready.ts';
import { useTexts } from '../../texts/use-texts.ts';

// The row at the foot of the tree that opens the trash of the book.
export function TrashButton({ onClick }: { onClick: () => void }) {
  const { trash } = useTexts();
  const ready: boolean = useReady();

  return (
    <Button kind="quiet" disabled={!ready} onClick={onClick} className="w-full justify-start gap-2 px-2 font-normal hover:bg-sidebar-accent disabled:opacity-100">
      <Trash2Icon className="text-muted-foreground" />
      {trash.trash}
    </Button>
  );
}
