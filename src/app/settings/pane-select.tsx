'use client';

import { ChoiceList } from '../../parts/choice-list.tsx';
import type { Texts } from './offers.ts';
import { PANES, PANE_ICONS } from './panes.ts';
import type { Pane } from './panes.ts';

interface Properties {
  texts: Texts;
  current: Pane;
  onChoose: (pane: Pane) => void;
}

export function PaneSelect({ texts, current, onChoose }: Properties) {
  const offered = PANES.map(function offer(value: Pane) {
    return { value, name: texts.panes[value], icon: PANE_ICONS[value] };
  });

  return (
    <div className="shrink-0 border-b p-2 pr-12 sm:hidden pointer-coarse:pr-14">
      <ChoiceList name={texts.heading} choices={offered} value={current} onChoose={onChoose} className="w-full" />
    </div>
  );
}
