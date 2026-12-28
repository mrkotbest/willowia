'use client';

import type { LucideIcon } from 'lucide-react';
import type { Pane } from './panes.ts';

interface Properties {
  name: string;
  icon: LucideIcon;
  pane: Pane;
  current: boolean;
  onChoose: (pane: Pane) => void;
}

export function PaneButton({ name, icon: Icon, pane, current, onChoose }: Properties) {
  function open(): void {
    onChoose(pane);
  }

  return (
    <button type="button" aria-current={current ? 'page' : undefined} onClick={open} className="flex h-8 w-full items-center gap-2 rounded-md px-2 text-left outline-none hover:bg-sidebar-accent/60 focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-medium pointer-coarse:h-10">
      <Icon className="size-4 shrink-0 text-muted-foreground" />
      <span className="truncate">{name}</span>
    </button>
  );
}
