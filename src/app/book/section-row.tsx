'use client';

import Link from 'next/link';
import type { KeyboardEvent, PointerEvent } from 'react';
import { isIdentifier } from '../../books/identifier.ts';
import type { Section } from '../../books/section.ts';
import { startDrag } from '../../parts/drag.ts';
import type { Landing } from '../../parts/drag.ts';
import { LandingMark } from '../../parts/landing-mark.tsx';
import { NameField } from '../../parts/name-field.tsx';
import { useNaming } from '../../parts/use-naming.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { SECTION_ICONS } from '../section-icons.ts';
import { sectionPane } from '../settings/panes.ts';
import type { PaneId } from '../settings/panes.ts';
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

const STEPS: Record<string, number> = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 };

// A section in the tree: it is opened, renamed where it stands, and moved by the pointer, the keys or its menu.
export function SectionRow({ section: { id, name, icon }, place, count, current, onMove, onOpenPane, onLeave }: Properties) {
  const { site } = useTexts();
  const { book, changeSection, moveSection } = useBook();
  const { naming, home, begin, finish } = useNaming<HTMLAnchorElement>(rename);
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

  function press(event: KeyboardEvent): void {
    const step: number | undefined = STEPS[event.key];

    if (event.key === 'F2') {
      begin();
    } else if (event.altKey && step !== undefined) {
      // The browser would go back or forward with the same keys.
      event.preventDefault();
      move(step);
    }
  }

  function land({ neighbour, side }: Landing): void {
    moveSection(id, neighbour, side);
  }

  function take(event: PointerEvent): void {
    startDrag(event, { id, name }, land);
  }

  function setUp(): void {
    onOpenPane(sectionPane(id));
  }

  if (!isIdentifier(id))
    return <li className={ROW}>{words}</li>;

  return (
    <li data-place={id} className="group/row relative">
      <LandingMark id={id} />
      {naming && <NameField label={site.name} name={name} onDone={finish} />}
      {!naming && <Link ref={home} href={`/books/${book.id}/sections/${id}`} draggable={false} aria-current={current ? 'page' : undefined} onClick={onLeave} onKeyDown={press} onPointerDown={take} className={`${ROW} pr-8 outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-[current=page]:bg-sidebar-accent aria-[current=page]:font-medium pointer-coarse:pr-10`}>{words}</Link>}
      {/* A menu that goes away together with its button leaves the focus to whatever had it before. */}
      <SectionMenu name={name} hidden={naming} first={place === 0} last={place === count - 1} onRename={begin} onMove={move} onSetUp={setUp} />
    </li>
  );
}
