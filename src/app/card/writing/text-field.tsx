'use client';

import { lazy, Suspense, useState } from 'react';
import type { Written } from '../../../writing/written.ts';
import { PendingText } from './pending-text.tsx';
import { PlainField } from './plain-field.tsx';
import { TextBoundary } from './text-boundary.tsx';
import { TextFrame } from './text-frame.tsx';

interface Properties {
  label: string;
  body: string;
  // The text as it was read; nothing where it could not be read.
  written: Written | null;
  onChange: (body: string, written: Written | null) => void;
}

// Reading a text needs only its document; the editor with its tools is loaded when a text is written.
const TextEditor = lazy(async function load() {
  const { TextEditor: component } = await import('./text-editor.tsx');

  return { default: component };
});

// The field in which a text is written. A text that the editor cannot hold, or an editor that fails, gives plain words;
// they stay so while the text is written, so that a text that was mended does not change its field under the hand.
export function TextField({ label, body, written, onChange }: Properties) {
  const [plain, setPlain] = useState<boolean>(false);

  if (written === null && !plain)
    setPlain(true);

  function fail(): void {
    setPlain(true);
  }

  if (plain || written === null)
    return <PlainField label={label} body={body} onChange={onChange} />;

  return (
    <Suspense fallback={<TextFrame><PendingText body={body} written={written} /></TextFrame>}>
      <TextBoundary onFail={fail}>
        <TextEditor label={label} body={body} written={written} onChange={onChange} onUnreadable={fail} />
      </TextBoundary>
    </Suspense>
  );
}
