'use client';

import type { Editor } from '@tiptap/core';
import { cn } from 'cn';
import { useTexts } from '../../../texts/use-texts.ts';
import { barLook } from './look.ts';
import { ToolButtons } from './tool-buttons.tsx';

// Stands under the text while the field has the focus. Its room is always kept, so that nothing jumps,
// and a press on it must not take the focus from the text.
export function TextToolbar({ editor }: { editor: Editor | null }) {
  const { card } = useTexts();

  return (
    <div
      role="toolbar"
      aria-label={card.formatting}
      className={cn(barLook, 'invisible flex items-center gap-0.5 px-1 group-focus-within/field:visible')}
      onMouseDown={function keepFocus(event): void {
        event.preventDefault();
      }}
    >
      {editor !== null && <ToolButtons editor={editor} />}
    </div>
  );
}
