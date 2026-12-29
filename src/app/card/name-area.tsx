'use client';

import { cn } from 'cn';
import { useEffect, useEffectEvent, useRef } from 'react';
import type { ChangeEvent, KeyboardEvent } from 'react';
import { LONGEST_NAME } from '../../books/names.ts';
import { headingLook } from './heading-look.ts';

interface Properties {
  name: string;
  // Names the field for a screen reader and stands in it as the placeholder.
  label: string;
  // Whether the focus goes into it when the card opens written without a name, if the card was reached from inside the site.
  focus: boolean;
  onFocused: () => void;
  onChange: (name: string) => void;
}

const LINE_BREAKS: RegExp = /\r\n|[\n\r]/g;

// The name of a card in the size of its heading. It grows when the name wraps, and it is always one line of text.
export function NameArea({ name, label, focus, onFocused, onChange }: Properties) {
  const field = useRef<HTMLTextAreaElement>(null);

  const arrive = useEffectEvent(function arrive(): void {
    if (!focus)
      return;

    // A page opened by its address leaves the focus alone, as the heading of a page does.
    if (navigator.userActivation?.hasBeenActive)
      field.current?.focus();

    onFocused();
  });

  useEffect(function begin(): void {
    arrive();
  }, []);

  function type({ target }: ChangeEvent<HTMLTextAreaElement>): void {
    onChange(target.value.replace(LINE_BREAKS, ' '));
  }

  // Enter ends the name; a key that finishes a word in some languages is not one.
  function press(event: KeyboardEvent<HTMLTextAreaElement>): void {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing)
      return;

    event.preventDefault();
    event.currentTarget.blur();
  }

  return (
    <textarea ref={field} rows={1} aria-label={label} placeholder={label} value={name} maxLength={LONGEST_NAME} autoComplete="off" onChange={type} onKeyDown={press} className={cn(headingLook, 'block w-full resize-none rounded-lg border border-input bg-transparent px-2.5 py-1 field-sizing-content outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30')} />
  );
}
