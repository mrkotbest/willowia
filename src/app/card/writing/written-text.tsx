'use client';

import type { Written } from '../../../writing/written.ts';
import { prose } from './look.ts';
import { PlainText } from './plain-text.tsx';
import { TextBoundary } from './text-boundary.tsx';
import { WrittenNode } from './written-node.tsx';

interface Properties {
  body: string;
  // The text as it was read; nothing where it could not be read.
  written: Written | null;
}

// Shows a text from the document alone, so that a card that is only read never loads the editor.
export function WrittenText({ body, written }: Properties) {
  if (written === null)
    return <PlainText body={body} />;

  return (
    <TextBoundary key={body} fallback={<PlainText body={body} />}>
      <div className={prose}>
        {(written.content ?? []).map(function show(node: Written, index: number) {
          return <WrittenNode key={index} node={node} />;
        })}
      </div>
    </TextBoundary>
  );
}
