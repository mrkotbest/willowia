'use client';

import { ChoiceList } from '../../parts/choice-list.tsx';
import { useTexts } from '../../texts/use-texts.ts';
import { turnToPane } from './pane-address.ts';
import type { PaneGroup, PaneId } from './panes.ts';

interface Properties {
  groups: PaneGroup[];
  current: PaneId;
}

export function PaneSelect({ groups, current }: Properties) {
  const { settings } = useTexts();
  const offered = groups.flatMap(function open({ panes }) {
    return panes.map(function offer({ id, name, icon, nested }) {
      return { value: id, name, icon, nested };
    });
  });

  return (
    <div className="shrink-0 border-b p-2 pr-12 sm:hidden pointer-coarse:pr-14">
      <ChoiceList name={settings.heading} choices={offered} value={current} onChoose={turnToPane} className="w-full" />
    </div>
  );
}
