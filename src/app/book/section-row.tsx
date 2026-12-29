'use client';

import Link from 'next/link';
import type { KeyboardEvent } from 'react';
import { isIdentifier } from '../../books/identifier.ts';
import type { Order } from '../../books/order.ts';
import type { Section } from '../../books/section.ts';
import type { Landing } from '../../parts/drag.ts';
import { LandingMark } from '../../parts/landing-mark.tsx';
import { NameField } from '../../parts/name-field.tsx';
import { refocusBeside } from '../../parts/refocus.ts';
import { useMovable } from '../../parts/use-movable.ts';
import { useNaming } from '../../parts/use-naming.ts';
import { countOf } from '../../texts/count.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { SECTION_ICONS } from '../section-icons.ts';
import { sectionPane } from '../settings/panes.ts';
import type { PaneId } from '../settings/panes.ts';
import { addressOfSection } from './section-address.ts';
import { SectionMenu } from './section-menu.tsx';
import { useBook } from './use-book.ts';

interface Properties {
  section: Section;
  // Where it stands in the list, from 0, and how many there are.
  place: number;
  count: number;
  current: boolean;
  onMove: (place: number, step: number) => void;
  onOpenPane: (pane: PaneId) => void;
  onLeave: () => void;
}

const ROW: string = 'flex h-8 items-center gap-2 rounded-md px-2 text-sm pointer-coarse:h-10';

// The three dots take the place of the count where they show only on hover.
const COUNT: string = 'md:pointer-fine:group-focus-within/row:invisible md:pointer-fine:group-hover/row:invisible md:pointer-fine:group-has-[[aria-expanded=true]]/row:invisible';

// The sections of the tree are one list, and the cards beside it are another.
const LIST: string = 'sections';

// A section in the tree: it is opened, renamed where it stands, and moved by the pointer, the keys or its menu.
export function SectionRow({ section, place, count, current, onMove, onOpenPane, onLeave }: Properties) {
  const { id, name, icon, mark, order, cards } = section;
  const { card, language, site } = useTexts();
  const { book, changeSection, moveSection, removeSection } = useBook();
  const { naming, home, begin, finish } = useNaming<HTMLAnchorElement>(rename);
  const { holder, link } = useMovable({ thing: { id, name, list: LIST }, movable: true, onStep: move, onLand: land });
  const Icon = SECTION_ICONS[icon];
  const words = (
    <>
      <Icon className="size-4 shrink-0 text-muted-foreground" />
      <span className="truncate">{name}</span>
    </>
  );

  function rename(wanted: string): void {
    changeSection(id, { name: wanted });
  }

  function move(step: number): void {
    onMove(place, step);
  }

  function land({ neighbour, side }: Landing): void {
    moveSection(id, neighbour, side);
  }

  function arrange(wanted: Order): void {
    changeSection(id, { order: wanted });
  }

  function press(event: KeyboardEvent): void {
    if (event.key === 'F2')
      begin();
    else
      link.onKeyDown(event);
  }

  function setUp(): void {
    onOpenPane(sectionPane(id));
  }

  function removeThis(): void {
    // The plot always stays, so there is always a row beside this one.
    refocusBeside(home.current?.closest('li'), 'a');
    removeSection(section);
  }

  if (!isIdentifier(id))
    return <li className={ROW}>{words}</li>;

  return (
    <li {...holder} className="group/row relative">
      <LandingMark id={id} />
      {naming && <NameField label={site.name} name={name} onDone={finish} />}
      {!naming && <Link ref={home} href={addressOfSection(book.id, id)} draggable={link.draggable} aria-current={current ? 'page' : undefined} onClick={onLeave} onKeyDown={press} onPointerDown={link.onPointerDown} className={`${ROW} pr-10 outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-medium max-md:pr-16 pointer-coarse:pr-16`}>{words}</Link>}
      {/* Outside the link, so that the link is named by the section alone. */}
      {!naming && (
        <span className="pointer-events-none absolute top-0 right-2 flex h-8 items-center text-[13px] text-muted-foreground tabular-nums max-md:right-8 pointer-coarse:right-8 pointer-coarse:h-10">
          <span aria-hidden="true" className={COUNT}>{cards}</span>
          <span className="sr-only">{countOf(cards, card.count, language)}</span>
        </span>
      )}
      {/* A menu that goes away together with its button leaves the focus to whatever had it before. */}
      <SectionMenu name={name} hidden={naming} first={place === 0} last={place === count - 1} plot={mark === 'plot'} order={order} onRename={begin} onMove={move} onOrder={arrange} onSetUp={setUp} onDelete={removeThis} />
    </li>
  );
}
