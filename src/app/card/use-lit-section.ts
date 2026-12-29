'use client';

import { useLayoutEffect } from 'react';
import { useTree } from '../book/use-tree.ts';

// Lights the section the open card stands in, in the tree beside it, for as long as the page is there.
export function useLitSection(section: string | undefined): void {
  const { setCardSection } = useTree();

  useLayoutEffect(function light(): () => void {
    setCardSection(section);

    return function dim(): void {
      setCardSection(undefined);
    };
  }, [section, setCardSection]);
}
