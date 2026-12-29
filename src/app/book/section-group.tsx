'use client';

import { Collapsible } from '@base-ui/react/collapsible';
import { ChevronRightIcon, PlusIcon, Settings2Icon } from 'lucide-react';
import { useState } from 'react';
import { isIdentifier } from '../../books/identifier.ts';
import { SECTION_ORDERS } from '../../books/order.ts';
import { IconButton } from '../../parts/icon-button.tsx';
import { MenuButton } from '../../parts/menu-button.tsx';
import { MenuChoices } from '../../parts/menu-choices.tsx';
import { MenuGroup } from '../../parts/menu-group.tsx';
import { MenuLine } from '../../parts/menu-line.tsx';
import { MenuRow } from '../../parts/menu-row.tsx';
import { NameField } from '../../parts/name-field.tsx';
import { useNaming } from '../../parts/use-naming.ts';
import { useReady } from '../../parts/use-ready.ts';
import { fill } from '../../texts/fill.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { offerOrders } from '../orders.ts';
import type { PaneId } from '../settings/panes.ts';
import { SectionRow } from './section-row.tsx';
import { useBook } from './use-book.ts';
import { useOpenSection } from './use-open-section.ts';

interface Properties {
  onOpenPane: (pane: PaneId) => void;
  // Called when a section is chosen, which on a phone takes the tree away.
  onLeave: () => void;
}

const TOOL: string = 'text-muted-foreground hover:bg-sidebar-accent';

// The sections of the book under a heading that folds them.
export function SectionGroup({ onOpenPane, onLeave }: Properties) {
  const { site, tree } = useTexts();
  const { book: { order, sections }, addSection, moveSection, orderSections } = useBook();
  const opened = useOpenSection();
  const ready: boolean = useReady();
  const [unfolded, setUnfolded] = useState<boolean>(true);
  const [said, say] = useState<string>('');
  const { naming, home, begin, finish } = useNaming<HTMLButtonElement>(addSection);

  function add(): void {
    setUnfolded(true);
    begin();
  }

  function setUp(): void {
    onOpenPane('sections');
  }

  function move(place: number, step: number): void {
    const moved = sections[place];
    const neighbour = sections[place + step];

    // Until the server has answered, a new section is not known to it as a neighbour.
    if (moved === undefined || neighbour === undefined || !isIdentifier(neighbour.id))
      return;

    moveSection(moved.id, neighbour.id, step < 0 ? 'before' : 'after');
    say(fill(tree.place, { name: moved.name, place: place + step + 1, count: sections.length }));
  }

  return (
    <Collapsible.Root open={unfolded} onOpenChange={setUnfolded}>
      <div className="flex h-8 items-center gap-0.5 pr-1 pointer-coarse:h-10">
        <Collapsible.Trigger disabled={!ready} className="group/heading flex h-full min-w-0 flex-1 items-center gap-1 rounded-md px-2 text-xs font-medium text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
          {tree.sections}
          <ChevronRightIcon className="size-3.5 transition-transform group-data-panel-open/heading:rotate-90" />
        </Collapsible.Trigger>
        <IconButton ref={home} icon={PlusIcon} name={tree.newSection} size="tinyIcon" onClick={add} className={TOOL} />
        <MenuButton name={fill(site.actions, { name: tree.sections })} size="tinyIcon" side="right" align="start" className={TOOL}>
          <MenuGroup name={tree.order}>
            <MenuChoices choices={offerOrders(tree.orders, SECTION_ORDERS)} value={order} onChoose={orderSections} />
          </MenuGroup>
          <MenuLine />
          <MenuRow icon={Settings2Icon} name={tree.allSettings} onChoose={setUp} />
        </MenuButton>
      </div>
      <Collapsible.Panel render={<ul aria-label={tree.sections} />}>
        {sections.map(function draw(section, place: number) {
          return <SectionRow key={section.id} section={section} place={place} count={sections.length} current={section.id === opened?.id} onMove={move} onOpenPane={onOpenPane} onLeave={onLeave} />;
        })}
        {naming && <li><NameField label={tree.newSection} onDone={finish} /></li>}
      </Collapsible.Panel>
      <p aria-live="polite" className="sr-only">{said}</p>
    </Collapsible.Root>
  );
}
