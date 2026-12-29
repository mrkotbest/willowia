'use client';

import type { Ref } from 'react';
import { WrittenText } from './writing/written-text.tsx';
import { CardHeading } from './card-heading.tsx';
import { filledTexts } from './card-words.ts';
import type { Draft } from './saving/draft.ts';

interface Properties {
  draft: Draft;
  heading: Ref<HTMLHeadingElement>;
}

// The card as it is read: what is empty is left out, and nothing can be changed.
export function ReadCard({ draft, heading }: Properties) {
  const { name, summary } = draft;

  return (
    <>
      <div className="flex flex-col gap-2">
        <CardHeading ref={heading} name={name} />
        {summary.trim() !== '' && <p className="text-base wrap-anywhere text-muted-foreground">{summary}</p>}
      </div>
      {filledTexts(draft).map(function draw(text) {
        return (
          <section key={text.id} className="flex flex-col gap-2">
            {text.name.trim() !== '' && <h2 className="text-base wrap-anywhere">{text.name}</h2>}
            <WrittenText body={text.body} written={text.written} />
          </section>
        );
      })}
    </>
  );
}
