'use client';

import { PanelLeftIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { IconButton } from '../../parts/icon-button.tsx';
import { useTexts } from '../../texts/use-texts.ts';
import { Crumb } from './crumb.tsx';
import { useTree } from './use-tree.ts';

interface Properties {
  title: string;
  // How many things the page holds.
  count?: number;
  // The section the page belongs to. Then the title only repeats the heading below.
  within?: { id: string; name: string };
  // What can be done with the page.
  children?: ReactNode;
}

// Stands over every page of a book.
export function PageHeader({ title, count, within, children }: Properties) {
  const { tree } = useTexts();
  const { toggle } = useTree();

  return (
    <header className="flex h-13 shrink-0 items-center gap-1 border-b px-3">
      <IconButton icon={PanelLeftIcon} name={tree.toggle} onClick={toggle} />
      {within ? <Crumb section={within} title={title} /> : <h1 className="min-w-0 truncate px-2 text-base">{title}</h1>}
      {count !== undefined && <span className="text-sm text-muted-foreground tabular-nums">{count}</span>}
      {children && <div className="ml-auto flex shrink-0 items-center gap-1 pl-2">{children}</div>}
    </header>
  );
}
