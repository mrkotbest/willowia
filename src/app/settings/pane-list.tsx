'use client';

import { useId } from 'react';
import { useTexts } from '../../texts/use-texts.ts';
import { PaneButton } from './pane-button.tsx';
import type { PaneGroup, PaneId } from './panes.ts';

interface Properties {
  groups: PaneGroup[];
  current: PaneId;
}

// Stands beside the open pane; a phone has a select in its place.
export function PaneList({ groups, current }: Properties) {
  const { settings } = useTexts();
  const id: string = useId();

  return (
    <nav aria-label={settings.heading} className="flex w-52 shrink-0 flex-col gap-3 overflow-y-auto border-r bg-sidebar p-2 max-sm:hidden">
      {groups.map(function draw({ name, panes }, place: number) {
        const heading: string = `${id}-${place}`;

        return (
          <div key={name}>
            <p id={heading} className="px-2 py-1 text-xs text-muted-foreground">{name}</p>
            <ul aria-labelledby={heading} className="flex flex-col gap-0.5">
              {panes.map(function drawPane(pane) {
                return <li key={pane.id}><PaneButton pane={pane} current={pane.id === current} /></li>;
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
