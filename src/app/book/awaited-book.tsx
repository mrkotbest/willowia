'use client';

import { useLinkStatus } from 'next/link';
import type { MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { Shape } from '../../parts/shape.tsx';
import { useSetting } from '../../settings/use-setting.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { pageLook } from './page-look.ts';

// Stands inside a link to a book. From the press until the book has arrived it shows its place over the page:
// an empty room of the width of the tree, and the header of a page.
export function AwaitedBook() {
  const { shelf } = useTexts();
  const { pending } = useLinkStatus();
  const [tree] = useSetting('tree');
  const [width] = useSetting('treeWidth');

  // A press on it would reach the link around it and ask for the book once more.
  function hold(event: MouseEvent): void {
    event.stopPropagation();
  }

  const place = (
    <div role="status" aria-label={shelf.loading} onClick={hold} className="fixed inset-0 z-50 flex overflow-hidden bg-sidebar">
      <div className="shrink-0 max-md:hidden" style={{ width: tree === 'hidden' ? 0 : Number(width) }} />
      <div className={pageLook} data-tree={tree}>
        <div className="flex h-13 shrink-0 items-center gap-3 border-b px-3">
          <Shape className="size-8" />
          <Shape className="h-5 w-32" />
        </div>
      </div>
    </div>
  );

  return pending && createPortal(place, document.body);
}
