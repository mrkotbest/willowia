'use client';

import { createContext, useContext } from 'react';

interface TreeState {
  // Hides or shows the tree; on a phone it opens over the page.
  toggle: () => void;
  // The section the open card stands in, which the page of a card tells.
  cardSection: string | undefined;
  setCardSection: (section: string | undefined) => void;
}

export const TreeContext = createContext<TreeState | undefined>(undefined);

export function useTree(): TreeState {
  const state = useContext(TreeContext);

  if (state === undefined)
    throw new Error('The tree stands only beside the pages of a book');

  return state;
}
