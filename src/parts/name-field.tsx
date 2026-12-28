'use client';

import { useRef } from 'react';
import type { FocusEvent, KeyboardEvent } from 'react';
import { LONGEST_NAME } from '../books/names.ts';
import { useTexts } from '../texts/use-texts.ts';
import { Field } from './field.tsx';
import { refuseTooLong } from './refuse-too-long.ts';

interface Properties {
  label: string;
  // The name that is being changed; nothing for a new thing.
  name?: string;
  // Called once: with the name that was entered, or with nothing where there is nothing to keep.
  // After a key the focus has nowhere to go by itself.
  onDone: (name: string, byKey: boolean) => void;
}

// Stands for a moment in the place of a name. Enter and leaving it keep what was typed, Escape does not.
export function NameField({ label, name = '', onDone }: Properties) {
  const { site } = useTexts();
  const done = useRef<boolean>(false);

  function finish(typed: string, byKey: boolean): void {
    if (done.current)
      return;

    const wanted: string = typed.trim();
    const unusable: boolean = wanted !== name && refuseTooLong(wanted, site.tooLong);

    // After Enter the field stays, so that what was typed can be made shorter.
    if (unusable && byKey)
      return;

    done.current = true;
    onDone(unusable || wanted === name ? '' : wanted, byKey);
  }

  function select({ target }: FocusEvent<HTMLInputElement>): void {
    target.select();
  }

  function leave({ target }: FocusEvent<HTMLInputElement>): void {
    finish(target.value, false);
  }

  function press(event: KeyboardEvent<HTMLInputElement>): void {
    // What lies around it, a dialog or a sheet, would take the same key for its own.
    event.stopPropagation();

    if (event.key === 'Enter' || event.key === 'Escape') {
      event.preventDefault();
      finish(event.key === 'Enter' ? event.currentTarget.value : '', true);
    }
  }

  return <Field autoFocus aria-label={label} placeholder={label} defaultValue={name} maxLength={LONGEST_NAME} autoComplete="off" onFocus={select} onBlur={leave} onKeyDown={press} />;
}
