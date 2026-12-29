'use client';

import { Fragment, useEffect, useEffectEvent, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { Book, OpenBook } from '../../books/book.ts';
import type { Trashed } from '../../books/trash.ts';
import { DialogTitle } from '../../parts/dialog-title.tsx';
import { DragGhost } from '../../parts/drag-ghost.tsx';
import { Sheet } from '../../parts/sheet.tsx';
import { SkipLink } from '../../parts/skip-link.tsx';
import { useSetting } from '../../settings/use-setting.ts';
import type { Profile } from '../../sign-in/profile.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { createListPlace, ListPlaceContext } from '../card/list-place.ts';
import { FailureStrip } from '../failure-strip.tsx';
import { FreshPages } from '../fresh-pages.tsx';
import { TrashSheet } from '../trash/trash-sheet.tsx';
import { BookSettings } from './book-settings.tsx';
import { pageLook } from './page-look.ts';
import { TreeColumn } from './tree-column.tsx';
import { Tree } from './tree.tsx';
import { useBookChanges } from './use-book-changes.ts';
import { BookContext } from './use-book.ts';
import { TreeContext } from './use-tree.ts';

interface Properties {
  saved: OpenBook;
  others: Book[];
  // What was deleted from the book.
  trashed: Trashed[];
  profile: Profile;
  children: ReactNode;
}

// The windows in which the tree has no place beside the page.
const PHONE: string = '(width < 48rem)';

// The tree of a book on the left and one of its pages on the right.
export function BookFrame({ saved, others, trashed, profile, children }: Properties) {
  const { tree } = useTexts();
  const [cardSection, setCardSection] = useState<string>();
  const state = useBookChanges(saved, cardSection);
  const [shown, show] = useSetting('tree');
  const [last, remember] = useSetting('book');
  const [sheet, setSheet] = useState<boolean>(false);
  const [trash, setTrash] = useState<boolean>(false);
  const [attempt, setAttempt] = useState<number>(0);
  const [listPlace] = useState(createListPlace);
  const content = useRef<HTMLElement>(null);

  // The shelf shows the book one was in last.
  const enter = useEffectEvent(function enter(): void {
    if (last !== saved.id)
      remember(saved.id);
  });

  useEffect(function noteEntry(): void {
    enter();
  }, [saved.id]);

  // A window that has grown has the tree beside the page again.
  useEffect(function watchWidth() {
    const phone = matchMedia(PHONE);

    phone.addEventListener('change', closeSheet);

    return function stop(): void {
      phone.removeEventListener('change', closeSheet);
    };
  }, []);

  function closeSheet(): void {
    setSheet(false);
  }

  function openTrash(): void {
    setTrash(true);
  }

  function closeTrash(): void {
    setTrash(false);
  }

  function tryAgain(): void {
    setAttempt(attempt + 1);
  }

  function toggle(): void {
    if (matchMedia(PHONE).matches)
      setSheet(true);
    else
      show(shown === 'hidden' ? 'shown' : 'hidden');
  }

  const inside = <Tree others={others} profile={profile} onOpenTrash={openTrash} onLeave={closeSheet} />;

  return (
    <BookContext value={state}>
      <TreeContext value={{ toggle, cardSection, setCardSection, trashed, tryAgain }}>
        <ListPlaceContext value={listPlace}>
          <SkipLink words={tree.skip} target={content} />
          <div className="flex h-dvh overflow-hidden bg-sidebar">
            <TreeColumn>{inside}</TreeColumn>
            <Sheet open={sheet} side="left" onClose={closeSheet} className="w-72 max-w-[85vw] bg-sidebar">
              <div className="sr-only"><DialogTitle>{tree.sections}</DialogTitle></div>
              <nav aria-label={tree.sections} className="min-h-0 flex-1">{inside}</nav>
            </Sheet>
            <main ref={content} id="content" tabIndex={-1} className={pageLook} data-tree={shown}>
              <FailureStrip />
              <FreshPages />
              <Fragment key={attempt}>{children}</Fragment>
            </main>
          </div>
          <BookSettings profile={profile} />
          <TrashSheet open={trash} book={saved.id} saved={trashed} onClose={closeTrash} />
          <DragGhost />
        </ListPlaceContext>
      </TreeContext>
    </BookContext>
  );
}
