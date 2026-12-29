'use client';

import { cn } from 'cn';
import { Trash2Icon } from 'lucide-react';
import { memo } from 'react';
import type { ChangeEvent } from 'react';
import { LONGEST_HEADING } from '../../books/text.ts';
import { fieldLook } from '../../parts/field-look.ts';
import { IconButton } from '../../parts/icon-button.tsx';
import { useTexts } from '../../texts/use-texts.ts';
import type { DraftText, TextEdit } from './saving/draft.ts';
import { TextField } from './writing/text-field.tsx';

interface Properties {
  text: DraftText;
  // Tells where the heading field and the remove button are, so that the focus can be put there.
  onPlace: (key: string, element: HTMLElement | null) => void;
  onChange: (id: string, part: TextEdit) => void;
  onRemove: (id: string) => void;
}

// One text as it is written: its heading, the button that removes it, and its words.
// It is drawn again only when its own text or one of the handlers changes, so a key in one text leaves the others alone.
export const TextRow = memo(function TextRow({ text: { id, name, body, written }, onPlace, onChange, onRemove }: Properties) {
  const { card } = useTexts();

  function place(element: HTMLInputElement | null): void {
    onPlace(`${id}:heading`, element);
  }

  function placeRemove(element: HTMLButtonElement | null): void {
    onPlace(`${id}:remove`, element);
  }

  function rename({ target }: ChangeEvent<HTMLInputElement>): void {
    onChange(id, { name: target.value });
  }

  function write(words: string, document: DraftText['written']): void {
    onChange(id, { body: words, written: document });
  }

  function remove(): void {
    onRemove(id);
  }

  return (
    <li className="flex flex-col gap-1.5">
      <div className="flex items-center gap-1.5">
        <input ref={place} aria-label={card.heading} placeholder={card.heading} value={name} maxLength={LONGEST_HEADING} autoComplete="off" onChange={rename} className={cn(fieldLook, 'w-full font-medium')} />
        <IconButton ref={placeRemove} icon={Trash2Icon} name={card.removeText} onClick={remove} />
      </div>
      <TextField label={name.trim() === '' ? card.write : name} body={body} written={written} onChange={write} />
    </li>
  );
});
