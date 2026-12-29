import type { Editor } from '@tiptap/core';
import { Selection } from '@tiptap/pm/state';
import type { Written } from '../../../writing/written.ts';

// Puts a text that came from outside into the editor by changing only what differs, so that the caret stays where it was.
// A selection that takes in what came would be typed over by the next key, so it falls to a caret after the words.
export function replaceOutside(editor: Editor, document: Written): void {
  const { state, view } = editor;
  const next = state.schema.nodeFromJSON(document);
  const start: number | null = state.doc.content.findDiffStart(next.content);

  if (start === null)
    return;

  const ends = state.doc.content.findDiffEnd(next.content)!;
  const overlap: number = Math.max(start - Math.min(ends.a, ends.b), 0);
  const endOld: number = ends.a + overlap;
  const endNew: number = ends.b + overlap;
  const transaction = state.tr.replace(start, endOld, next.slice(start, endNew)).setMeta('addToHistory', false).setMeta('preventUpdate', true).setMeta('outside', true);
  const { from, to } = transaction.selection;

  if (from < to && from < endNew && to > start)
    transaction.setSelection(Selection.near(transaction.doc.resolve(endNew), -1));

  view.dispatch(transaction);

  if (!editor.state.doc.eq(next))
    editor.chain().setMeta('addToHistory', false).setMeta('outside', true).setContent(document, { emitUpdate: false }).run();
}
