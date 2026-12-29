'use client';

import { useTexts } from '../../texts/use-texts.ts';

// What a card is called where it is shown; a card without a name is untitled.
export function useTitle(): (name: string) => string {
  const { card } = useTexts();

  return function titleOf(name: string): string {
    return name.trim() || card.untitled;
  };
}
