'use client';

import { cn } from 'cn';
import { ArrowDownIcon, ArrowUpIcon, PencilIcon, Settings2Icon } from 'lucide-react';
import { MenuButton } from '../../parts/menu-button.tsx';
import { MenuRow } from '../../parts/menu-row.tsx';
import { fill } from '../../texts/fill.ts';
import { useTexts } from '../../texts/use-texts.ts';

interface Properties {
  name: string;
  // Out of sight while the name is being typed.
  hidden: boolean;
  // Whether there is a section on that side to change places with.
  first: boolean;
  last: boolean;
  onRename: () => void;
  onMove: (step: number) => void;
  onSetUp: () => void;
}

// Under a finger a button this small places itself in the row, for the sake of the area around it, and has to be told again.
const PLACE: string = 'absolute top-1 right-1 pointer-coarse:absolute pointer-coarse:top-2';

export function SectionMenu({ name, hidden, first, last, onRename, onMove, onSetUp }: Properties) {
  const { site, tree } = useTexts();

  function moveUp(): void {
    onMove(-1);
  }

  function moveDown(): void {
    onMove(1);
  }

  return (
    <MenuButton name={fill(site.actions, { name })} size="tinyIcon" side="right" align="start" className={cn(hidden && 'invisible', PLACE, 'aria-expanded:opacity-100 md:pointer-fine:not-group-focus-within/row:not-group-hover/row:not-aria-expanded:opacity-0')}>
      <MenuRow icon={PencilIcon} name={tree.rename} keys="F2" onChoose={onRename} />
      <MenuRow icon={ArrowUpIcon} name={tree.earlier} keys="Alt ↑" disabled={first} onChoose={moveUp} />
      <MenuRow icon={ArrowDownIcon} name={tree.later} keys="Alt ↓" disabled={last} onChoose={moveDown} />
      <MenuRow icon={Settings2Icon} name={tree.sectionSettings} onChoose={onSetUp} />
    </MenuButton>
  );
}
