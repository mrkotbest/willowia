'use client';

import { useEffect, useEffectEvent, useState } from 'react';
import type { ChangeEvent, KeyboardEvent } from 'react';
import { LONGEST_NAME } from '../../books/names.ts';
import { Field } from '../../parts/field.tsx';
import { refuseTooLong } from '../../parts/refuse-too-long.ts';
import { useTexts } from '../../texts/use-texts.ts';

interface Properties {
  label: string;
  name: string;
  onRename: (name: string) => void;
}

// Kept when it is left, on Enter, and when the settings close in any way; emptied, it goes back to the old name.
export function NameInput({ label, name, onRename }: Properties) {
  const { site } = useTexts();
  const [typed, type] = useState<string>(name);
  const [known, learn] = useState<string>(name);

  // A name that was changed elsewhere takes the place of what is in the field.
  if (known !== name) {
    learn(name);
    type(name);
  }

  function settle(byKey: boolean): void {
    const wanted: string = typed.trim();
    const unusable: boolean = wanted !== name && refuseTooLong(wanted, site.tooLong);

    // After Enter it stays in the field, so that it can be made shorter.
    if (unusable && byKey)
      return;

    if (unusable || wanted === '' || wanted === name)
      type(name);
    else
      onRename(wanted);
  }

  function leave(): void {
    settle(false);
  }

  const leaveLast = useEffectEvent(leave);

  useEffect(function watchClosing() {
    return function close(): void {
      leaveLast();
    };
  }, []);

  function change({ target }: ChangeEvent<HTMLInputElement>): void {
    type(target.value);
  }

  function confirm(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key === 'Enter')
      settle(true);
  }

  return (
    <div className="w-64 max-sm:w-full">
      <Field aria-label={label} value={typed} maxLength={LONGEST_NAME} autoComplete="off" onChange={change} onBlur={leave} onKeyDown={confirm} />
    </div>
  );
}
