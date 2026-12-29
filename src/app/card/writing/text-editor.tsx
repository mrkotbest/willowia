'use client';

import { EditorContent, useEditor } from '@tiptap/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createExtensions } from '../../../writing/extensions.ts';
import { readBody } from '../../../writing/markdown.ts';
import { createWriter } from '../../../writing/writer.ts';
import type { Written } from '../../../writing/written.ts';
import { useTexts } from '../../../texts/use-texts.ts';
import { EmptyHint } from './empty-hint.tsx';
import { createLimits, sayLimits } from './limits-extension.ts';
import { writingLook } from './look.ts';
import { partTables } from './parted-tables.ts';
import { PendingText } from './pending-text.tsx';
import { replaceOutside } from './replace-outside.ts';
import { TextFrame } from './text-frame.tsx';
import { TextToolbar } from './text-toolbar.tsx';
import { useLimitWords } from './use-limit-words.ts';

interface Properties {
  label: string;
  body: string;
  // The text as it was read from the same words; it is what the editor opens with.
  written: Written;
  onChange: (body: string, written: Written | null) => void;
  // Called when a text that came from outside is one the editor cannot hold.
  onUnreadable: () => void;
}

// A text written in place, with the tools under it. What the editor gives is handed on at once, so a text that
// differs from the last one given came from outside, and the editor has nothing of its own to lose by taking it.
export function TextEditor({ label, body, written, onChange, onUnreadable }: Properties) {
  const { card } = useTexts();
  const limits = useLimitWords();
  // What the editor was last given or last gave back, so that its own change is not taken in again.
  const kept = useRef<string>(body);
  // The text it opens with is kept as well, since another object at every key would be taken for another text.
  const [{ write, extensions, content }] = useState(function make() {
    const writer = createWriter();

    return { write: writer, extensions: [...createExtensions(), createLimits(writer)], content: written };
  });
  // A new object on every render would make the editor update its field at every key, in every text of the card.
  const editorProps = useMemo(function describe() {
    return {
      attributes: { 'class': writingLook, 'aria-label': label, 'aria-multiline': 'true', 'aria-placeholder': card.write },
      transformPastedHTML: partTables,
    };
  }, [label, card.write]);
  const editor = useEditor({
    extensions,
    content,
    immediatelyRender: false,
    editorProps,
    onUpdate: function update({ editor: current }): void {
      const document: Written = current.getJSON();
      const markdown: string = write(document);

      if (markdown === kept.current)
        return;

      kept.current = markdown;
      onChange(markdown, document);
    },
  });

  useEffect(function say(): void {
    if (editor !== null)
      sayLimits(editor, limits);
  }, [editor, limits]);

  useEffect(function follow(): void {
    if (editor === null || body === kept.current)
      return;

    kept.current = body;

    const document: Written | null = readBody(body);

    if (document === null)
      onUnreadable();
    else
      replaceOutside(editor, document);
  }, [body, editor, onUnreadable]);

  return (
    <TextFrame bar={<TextToolbar editor={editor} />}>
      {editor === null
        ? <PendingText body={body} written={written} />
        : (
          <>
            <EmptyHint editor={editor} />
            <EditorContent editor={editor} className="flex flex-1 flex-col" />
          </>
        )}
    </TextFrame>
  );
}
