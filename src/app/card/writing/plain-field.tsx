'use client';

import { cn } from 'cn';
import type { ChangeEvent } from 'react';
import { LONGEST_TEXT, toBody } from '../../../books/text.ts';
import { nestsTooDeep } from '../../../writing/limits.ts';
import type { Written } from '../../../writing/written.ts';
import { writingLook } from './look.ts';
import { refuse } from './refuse.ts';
import { TextFrame } from './text-frame.tsx';
import { useLimitWords } from './use-limit-words.ts';

interface Properties {
  label: string;
  body: string;
  onChange: (body: string, written: Written | null) => void;
}

// A text that the editor cannot hold is written as plain words, signs and all, so that it can still be mended.
// It refuses what the editor refuses, except that a text already past a limit may be made shorter.
export function PlainField({ label, body, onChange }: Properties) {
  const words = useLimitWords();

  function type(event: ChangeEvent<HTMLTextAreaElement>): void {
    const typed: string = toBody(event.target.value);
    const longer: boolean = typed.length > body.length;

    if (longer && typed.length > LONGEST_TEXT) {
      refuse(words.tooLong);

      return;
    }

    if (nestsTooDeep(typed) && (longer || !nestsTooDeep(body))) {
      refuse(words.tooDeep);

      return;
    }

    onChange(typed, null);
  }

  return (
    <TextFrame>
      <textarea aria-label={label} value={body} className={cn(writingLook, 'block w-full resize-none field-sizing-content')} onChange={type} />
    </TextFrame>
  );
}
