import { BookOpenIcon, ListTreeIcon, PaletteIcon, UserRoundIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { OpenBook } from '../../books/book.ts';
import type { Section } from '../../books/section.ts';
import type { Texts } from '../../texts/interface.ts';
import { SECTION_ICONS } from '../section-icons.ts';

// What the address calls a pane.
export type PaneId = 'look' | 'profile' | 'book' | 'sections' | `section.${string}`;

export interface Pane {
  id: PaneId;
  name: string;
  icon: LucideIcon;
  // Whether it stands under the pane before it.
  nested?: boolean;
}

export interface PaneGroup {
  name: string;
  panes: Pane[];
}

export function sectionPane(section: string): PaneId {
  return `section.${section}`;
}

export function listGeneral({ settings }: Texts): PaneGroup {
  return {
    name: settings.general,
    panes: [
      { id: 'look', name: settings.panes.look, icon: PaletteIcon },
      { id: 'profile', name: settings.panes.profile, icon: UserRoundIcon },
    ],
  };
}

// From the shelf only the name and the cover of a book are set.
export function listCover({ settings }: Texts): PaneGroup {
  return { name: settings.ofBook, panes: [{ id: 'book', name: settings.panes.book, icon: BookOpenIcon }] };
}

export function listOfBook(texts: Texts, book: OpenBook): PaneGroup {
  const { name, panes } = listCover(texts);

  return { name, panes: [...panes, { id: 'sections', name: texts.settings.panes.sections, icon: ListTreeIcon }, ...book.sections.map(describe)] };
}

// A section that is gone leads to the list of all, and an address nobody knows to the first pane.
export function findPane(groups: PaneGroup[], asked: string): Pane | undefined {
  const panes = groups.flatMap(function open(group) {
    return group.panes;
  });

  function find(id: string): Pane | undefined {
    return panes.find(function matches(pane): boolean {
      return pane.id === id;
    });
  }

  return find(asked) ?? (asked.startsWith(sectionPane('')) ? find('sections') : undefined) ?? panes[0];
}

function describe({ id, name, icon }: Section): Pane {
  return { id: sectionPane(id), name, icon: SECTION_ICONS[icon], nested: true };
}
