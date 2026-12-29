'use client';

import type { ChangeEvent, Ref } from 'react';
import { LONGEST_SUMMARY } from '../../books/card.ts';
import type { Look } from '../../books/section.ts';
import { Field } from '../../parts/field.tsx';
import { useTexts } from '../../texts/use-texts.ts';
import { CardHeading } from './card-heading.tsx';
import { NameArea } from './name-area.tsx';
import type { CardEdit, Draft, TextEdit } from './saving/draft.ts';
import { TextsPart } from './texts-part.tsx';

interface Properties {
  draft: Draft;
  // How the section of the card shows its cards: a portrait has a person's name, any other thing a title.
  look: Look | undefined;
  heading: Ref<HTMLHeadingElement>;
  focusName: boolean;
  onNameFocused: () => void;
  change: (part: CardEdit) => void;
  changeText: (id: string, part: TextEdit) => void;
}

// The card as it is written, in the same places as when it is read.
export function WrittenCard({ draft, look, heading, focusName, onNameFocused, change, changeText }: Properties) {
  const { card } = useTexts();

  function rename(name: string): void {
    change({ name });
  }

  function summarise({ target }: ChangeEvent<HTMLInputElement>): void {
    change({ summary: target.value });
  }

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <CardHeading ref={heading} name={draft.name} hidden />
        <NameArea name={draft.name} label={look === 'portraits' ? card.person : card.title} focus={focusName} onFocused={onNameFocused} onChange={rename} />
        <Field aria-label={card.summary} placeholder={card.summary} value={draft.summary} maxLength={LONGEST_SUMMARY} autoComplete="off" onChange={summarise} />
      </div>
      <TextsPart draft={draft} changeText={changeText} />
    </>
  );
}
