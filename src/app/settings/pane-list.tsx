'use client';

import type { Texts } from './offers.ts';
import { PaneButton } from './pane-button.tsx';
import { PANES, PANE_ICONS } from './panes.ts';
import type { Pane } from './panes.ts';

interface Properties {
  texts: Texts;
  current: Pane;
  onChoose: (pane: Pane) => void;
}

// Stands beside the open pane; a phone has a select in its place.
export function PaneList({ texts, current, onChoose }: Properties) {
  return (
    <nav aria-label={texts.heading} className="w-52 shrink-0 overflow-y-auto border-r bg-sidebar p-2 max-sm:hidden">
      <p id="general" className="px-2 py-1 text-xs text-muted-foreground">{texts.general}</p>
      <ul aria-labelledby="general" className="flex flex-col gap-0.5">
        {PANES.map(function draw(pane: Pane) {
          return <li key={pane}><PaneButton name={texts.panes[pane]} icon={PANE_ICONS[pane]} pane={pane} current={pane === current} onChoose={onChoose} /></li>;
        })}
      </ul>
    </nav>
  );
}
