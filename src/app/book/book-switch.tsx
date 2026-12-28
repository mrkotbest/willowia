'use client';

import { Menu } from '@base-ui/react/menu';
import { ChevronsUpDownIcon, ImageIcon, LibraryBigIcon } from 'lucide-react';
import type { Book } from '../../books/book.ts';
import { Button } from '../../parts/button.tsx';
import { MenuGroup } from '../../parts/menu-group.tsx';
import { MenuLine } from '../../parts/menu-line.tsx';
import { MenuLink } from '../../parts/menu-link.tsx';
import { MenuPopup } from '../../parts/menu-popup.tsx';
import { MenuRow } from '../../parts/menu-row.tsx';
import { useReady } from '../../parts/use-ready.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { Cover } from '../covers/cover.tsx';
import type { PaneId } from '../settings/panes.ts';
import { useBook } from './use-book.ts';

interface Properties {
  others: Book[];
  onOpenPane: (pane: PaneId) => void;
}

// The name of the open book is also the way to the shelf and to another book.
export function BookSwitch({ others, onOpenPane }: Properties) {
  const { shelf } = useTexts();
  const { book } = useBook();
  const ready: boolean = useReady();

  function setUp(): void {
    onOpenPane('book');
  }

  return (
    <Menu.Root>
      <Menu.Trigger render={<Button kind="quiet" />} disabled={!ready} className="h-12 w-full justify-start gap-2.5 px-2 text-base font-semibold hover:bg-sidebar-accent disabled:opacity-100">
        <Cover name={book.name} drawing={book.drawing} className="w-6 shrink-0" />
        <span className="min-w-0 flex-1 truncate text-left tracking-[-0.015em]">{book.name}</span>
        <ChevronsUpDownIcon className="text-muted-foreground" />
      </Menu.Trigger>
      <MenuPopup align="start" className="max-w-80 min-w-60">
        <MenuLink to="/books">
          <LibraryBigIcon />
          {shelf.all}
        </MenuLink>
        <MenuRow icon={ImageIcon} name={shelf.setUp} onChoose={setUp} />
        {others.length > 0 && (
          <>
            <MenuLine />
            <MenuGroup name={shelf.another}>
              {others.map(function draw({ id, name, drawing }) {
                return (
                  <MenuLink key={id} to={`/books/${id}`}>
                    <Cover name={name} drawing={drawing} className="w-4 shrink-0" />
                    <span className="truncate">{name}</span>
                  </MenuLink>
                );
              })}
            </MenuGroup>
          </>
        )}
      </MenuPopup>
    </Menu.Root>
  );
}
