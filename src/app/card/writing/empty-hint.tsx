'use client';

import type { Editor } from '@tiptap/core';
import { useEditorState } from '@tiptap/react';
import { useTexts } from '../../../texts/use-texts.ts';

// Says where to write while a text is one empty paragraph. An empty list is an empty document too, but it has its own mark.
// It has to be made once the editor is there: made before it, it would not hear of the editor until the first key.
export function EmptyHint({ editor }: { editor: Editor }) {
  const { card } = useTexts();
  const empty: boolean = useEditorState({
    editor,
    selector: function select({ editor: current }): boolean {
      const { doc } = current.state;

      return doc.childCount === 1 && doc.firstChild?.type.name === 'paragraph' && doc.firstChild.content.size === 0;
    },
  });

  if (!empty)
    return null;

  return <span aria-hidden="true" className="pointer-events-none absolute top-2 left-2.5 font-reading text-reading text-muted-foreground">{card.write}</span>;
}
