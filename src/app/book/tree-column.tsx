'use client';

import { cn } from 'cn';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { ColumnEdge } from '../../parts/column-edge.tsx';
import { TREE_WIDTH } from '../../settings/choices.ts';
import { useSetting } from '../../settings/use-setting.ts';
import { useTexts } from '../../texts/use-texts.ts';

// The place of the tree beside the page. Hidden, it gives its room away but keeps its width.
export function TreeColumn({ children }: { children: ReactNode }) {
  const { tree } = useTexts();
  const [shown] = useSetting('tree');
  const [kept, keep] = useSetting('treeWidth');
  // While the edge is being moved only this part of the page is drawn again, and nothing is kept.
  const [moving, move] = useState<number>();
  const width: number = moving ?? Number(kept);
  const hidden: boolean = shown === 'hidden';

  function settle(wanted: number): void {
    move(undefined);

    if (wanted !== Number(kept))
      keep(String(wanted));
  }

  return (
    <div className={cn('relative shrink-0 overflow-hidden max-md:hidden', moving === undefined && 'transition-[width] duration-200 ease-linear')} style={{ width: hidden ? 0 : width }}>
      <nav aria-label={tree.sections} className={cn('absolute inset-y-0 right-0 transition-[visibility] duration-200', hidden && 'invisible')} style={{ width }}>
        {children}
        <ColumnEdge name={tree.width} width={width} {...TREE_WIDTH} onMove={move} onSettle={settle} />
      </nav>
    </div>
  );
}
