'use client';

import { createContext, useContext } from 'react';
import type { Texts } from './interface.ts';

export const TextsContext = createContext<Texts | undefined>(undefined);

// The words of the interface in the language the server has chosen for this page.
export function useTexts(): Texts {
  const texts = useContext(TextsContext);

  if (texts === undefined)
    throw new Error('The texts are known only inside the root of the page');

  return texts;
}
