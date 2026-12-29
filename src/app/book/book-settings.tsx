'use client';

import type { Profile } from '../../sign-in/profile.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { BookPane } from '../settings/book-pane.tsx';
import { GeneralPane } from '../settings/general-pane.tsx';
import { useAskedPane } from '../settings/pane-address.ts';
import { listGeneral, listOfBook, sectionPane } from '../settings/panes.ts';
import type { PaneId } from '../settings/panes.ts';
import { SectionPane } from '../settings/section-pane.tsx';
import { SectionsPane } from '../settings/sections-pane.tsx';
import { SettingsWindow } from '../settings/settings-window.tsx';
import { useBookRemoval } from './use-book-removal.ts';
import { useBook } from './use-book.ts';

// Inside a book the settings hold those of the book too, and of each of its sections.
export function BookSettings({ profile }: { profile: Profile }) {
  const texts = useTexts();
  const { book, renameBook, chooseDrawing } = useBook();
  const remove = useBookRemoval();
  const asked: string | undefined = useAskedPane();

  function draw(pane: PaneId) {
    const section = book.sections.find(function matches({ id }): boolean {
      return sectionPane(id) === pane;
    });

    if (section !== undefined)
      return <SectionPane section={section} />;

    if (pane === 'book')
      return <BookPane book={book} onRename={renameBook} onDraw={chooseDrawing} onDelete={remove} />;

    return pane === 'sections' ? <SectionsPane /> : <GeneralPane pane={pane} profile={profile} />;
  }

  return <SettingsWindow asked={asked} groups={[listGeneral(texts), listOfBook(texts, book)]} draw={draw} />;
}
