'use client';

import { PanelLeftIcon } from 'lucide-react';
import { IconButton } from '../../parts/icon-button.tsx';
import { useTexts } from '../../texts/use-texts.ts';
import { useTree } from './use-tree.ts';

// Stands over every page of a book.
export function PageHeader({ title }: { title: string }) {
  const { tree } = useTexts();
  const { toggle } = useTree();

  return (
    <header className="flex h-13 shrink-0 items-center gap-1 border-b px-3">
      <IconButton icon={PanelLeftIcon} name={tree.toggle} onClick={toggle} />
      <h1 className="min-w-0 truncate px-2 text-base">{title}</h1>
    </header>
  );
}
