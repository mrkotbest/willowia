'use client';

import { useState } from 'react';
import { useSetting } from '../settings/use-setting.ts';

interface ColumnWidth {
  // What the column is now, also while its edge is being moved.
  width: number;
  moving: boolean;
  move: (width: number) => void;
  settle: (width: number) => void;
}

// The width of a column that has an edge to drag, kept as a setting once the edge is let go.
export function useColumnWidth(setting: 'treeWidth' | 'listWidth'): ColumnWidth {
  const [kept, keep] = useSetting(setting);
  // While the edge is being moved only this part of the page is drawn again, and nothing is kept.
  const [moving, move] = useState<number>();

  function settle(wanted: number): void {
    move(undefined);

    if (wanted !== Number(kept))
      keep(String(wanted));
  }

  return { width: moving ?? Number(kept), moving: moving !== undefined, move, settle };
}
