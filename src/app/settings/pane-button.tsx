'use client';

import { cn } from 'cn';
import { turnToPane } from './pane-address.ts';
import type { Pane } from './panes.ts';

interface Properties {
  pane: Pane;
  current: boolean;
}

export function PaneButton({ pane: { id, name, icon: Icon, nested = false }, current }: Properties) {
  function open(): void {
    turnToPane(id);
  }

  return (
    <button type="button" aria-current={current ? 'page' : undefined} onClick={open} className={cn('flex h-8 w-full items-center gap-2 rounded-md px-2 text-left outline-none hover:bg-sidebar-accent/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-medium pointer-coarse:h-10', nested && 'pl-6')}>
      <Icon className="size-4 shrink-0 text-muted-foreground" />
      <span className="truncate">{name}</span>
    </button>
  );
}
