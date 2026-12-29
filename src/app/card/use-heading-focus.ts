'use client';

import { useEffect } from 'react';
import type { RefObject } from 'react';

// Puts the focus on the heading when the page is reached from inside the site, unless something on the page holds it already.
// A page opened by its address leaves the focus alone.
export function useHeadingFocus(heading: RefObject<HTMLHeadingElement | null>): void {
  useEffect(function reach(): void {
    const page = heading.current?.closest('main');
    const held = document.activeElement;

    if (!navigator.userActivation?.hasBeenActive)
      return;

    if (page && held && held !== page && page.contains(held))
      return;

    heading.current?.focus();
  }, [heading]);
}
