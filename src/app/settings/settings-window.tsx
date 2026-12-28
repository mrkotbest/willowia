'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';
import { DialogTitle } from '../../parts/dialog-title.tsx';
import { Dialog } from '../../parts/dialog.tsx';
import { closePane } from './pane-address.ts';
import { PaneList } from './pane-list.tsx';
import { PaneSelect } from './pane-select.tsx';
import { findPane } from './panes.ts';
import type { PaneGroup, PaneId } from './panes.ts';

interface Properties {
  // What the address asks for; nothing means closed.
  asked: string | undefined;
  groups: PaneGroup[];
  home?: () => HTMLElement | null;
  draw: (pane: PaneId) => ReactNode;
}

// The settings in one window over whatever page is open. Only the pane scrolls: its title and the list stay in sight.
export function SettingsWindow({ asked, groups, home, draw }: Properties) {
  // While it closes, the window goes on showing what it showed.
  const [shown, show] = useState<string>(asked ?? '');
  const pane = findPane(groups, shown);

  if (asked !== undefined && asked !== shown)
    show(asked);

  return pane && (
    <Dialog open={asked !== undefined} onClose={closePane} home={home} className="h-160 max-sm:inset-0 max-sm:size-full max-sm:max-h-none max-sm:translate-none max-sm:flex-col max-sm:rounded-none sm:max-w-224">
      <PaneList groups={groups} current={pane.id} />
      <PaneSelect groups={groups} current={pane.id} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex h-11 shrink-0 items-center border-b pr-12 pl-6 max-sm:sr-only">
          <DialogTitle>{pane.name}</DialogTitle>
        </header>
        <div key={pane.id} className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">{draw(pane.id)}</div>
      </div>
    </Dialog>
  );
}
