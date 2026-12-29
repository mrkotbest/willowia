'use client';

import type { Book } from '../../books/book.ts';
import type { Drawing } from '../../books/drawings.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { BookPane } from '../settings/book-pane.tsx';
import { useAskedPane } from '../settings/pane-address.ts';
import { listCover } from '../settings/panes.ts';
import { SettingsWindow } from '../settings/settings-window.tsx';

interface Properties {
  // The one in the showcase.
  book: Book;
  onRename: (name: string) => void;
  onDraw: (drawing: Drawing) => void;
  onDelete: () => void;
  home: () => HTMLElement | null;
}

// The name and cover of a book, set without leaving the shelf.
export function CoverSettings({ book, onRename, onDraw, onDelete, home }: Properties) {
  const texts = useTexts();
  const asked: string | undefined = useAskedPane();

  function draw() {
    return <BookPane key={book.id} book={book} onRename={onRename} onDraw={onDraw} onDelete={onDelete} />;
  }

  return <SettingsWindow asked={asked === 'book' ? asked : undefined} groups={[listCover(texts)]} home={home} draw={draw} />;
}
