'use client';

import type { MouseEvent, RefObject } from 'react';

interface Properties {
  words: string;
  target: RefObject<HTMLElement | null>;
}

// Seen only while it has the focus.
export function SkipLink({ words, target }: Properties) {
  function skip(event: MouseEvent): void {
    // Not every browser moves the focus along with the address.
    event.preventDefault();
    target.current?.focus();
  }

  return <a href="#content" onClick={skip} className="fixed top-2 left-2 z-60 rounded-lg bg-background px-3 py-2 text-sm font-medium shadow-lg ring-2 ring-ring outline-none not-focus:sr-only">{words}</a>;
}
