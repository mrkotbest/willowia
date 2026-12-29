'use client';

import type { Book } from '../../books/book.ts';
import type { Drawing } from '../../books/drawings.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { CoverChoice } from '../covers/cover-choice.tsx';
import { DeleteRow } from './delete-row.tsx';
import { NameInput } from './name-input.tsx';
import { Row } from './row.tsx';

interface Properties {
  book: Book;
  onRename: (name: string) => void;
  onDraw: (drawing: Drawing) => void;
  onDelete: () => void;
}

export function BookPane({ book: { name, drawing }, onRename, onDraw, onDelete }: Properties) {
  const { settings, trash } = useTexts();

  return (
    <>
      <Row name={settings.bookName}>
        <NameInput label={settings.bookName} name={name} onRename={onRename} />
      </Row>
      <Row name={settings.cover} stacked>
        <CoverChoice name={name} drawing={drawing} onChoose={onDraw} />
      </Row>
      <DeleteRow name={trash.deleteBook} onDelete={onDelete} />
    </>
  );
}
