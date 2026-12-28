'use client';

import { useRef, useState } from 'react';
import type { RefObject } from 'react';
import { flushSync } from 'react-dom';

interface Naming<Home> {
  naming: boolean;
  // Takes the focus back after a key, once the field is gone.
  home: RefObject<Home | null>;
  begin: () => void;
  finish: (name: string, byKey: boolean) => void;
}

// Opens a field for a name and closes it again, and keeps a name only if one was entered.
export function useNaming<Home extends HTMLElement>(keep: (name: string) => void): Naming<Home> {
  const [naming, setNaming] = useState<boolean>(false);
  const home = useRef<Home>(null);

  function begin(): void {
    setNaming(true);
  }

  function finish(name: string, byKey: boolean): void {
    flushSync(function close(): void {
      setNaming(false);
    });

    if (byKey)
      home.current?.focus();

    if (name !== '')
      keep(name);
  }

  return { naming, home, begin, finish };
}
