'use client';

import { useRef, useState } from 'react';
import type { HTMLAttributes } from 'react';
import type { ListedCard } from '../../books/card.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { PageHeader } from '../book/page-header.tsx';
import { useBook } from '../book/use-book.ts';
import { CardMenu } from '../cards/card-menu.tsx';
import { useTitle } from '../cards/use-title.ts';
import { CardList } from './card-list.tsx';
import { CopyButton } from './copy-button.tsx';
import { ReadCard } from './read-card.tsx';
import { SavingNote } from './saving-note.tsx';
import { useDraft } from './saving/use-draft.ts';
import type { OpenCard } from './saving/draft.ts';
import { useCardRemoval } from './use-card-removal.ts';
import { useHeadingFocus } from './use-heading-focus.ts';
import { useLitSection } from './use-lit-section.ts';
import { WrittenCard } from './written-card.tsx';
import { WritingButton } from './writing-button.tsx';
import { useWriting } from './writing-address.ts';

interface Properties {
  saved: OpenCard;
  // The cards of its section as they were read, in the order by hand.
  listed: ListedCard[];
}

// A card, read or written, with the cards of its section beside it. It has to be made anew for each card, by its key.
export function CardPage({ saved, listed }: Properties) {
  const { card } = useTexts();
  const titleOf = useTitle();
  const { book } = useBook();
  const { draft, state, change, changeText } = useDraft(book.id, saved);
  const writing: boolean = useWriting();
  // A card that is opened written and has no name, as a new one is, takes the focus into its name.
  const [naming, setNaming] = useState<boolean>(writing && saved.name === '');
  const heading = useRef<HTMLHeadingElement>(null);
  const section = book.sections.find(function isHolder({ id }): boolean {
    return id === saved.section;
  });

  const remove = useCardRemoval(section, listed);

  useLitSection(section?.id);
  useHeadingFocus(heading);

  const title: string = titleOf(draft.name);
  // Safari does not scroll by keys a box that holds nothing which takes the focus, as a card that is only read does.
  const scrolling: HTMLAttributes<HTMLDivElement> = writing ? {} : { 'tabIndex': 0, 'role': 'region', 'aria-label': title };

  function settleName(): void {
    setNaming(false);
  }

  function removeThis(): void {
    remove(draft.id, draft.name);
  }

  return (
    <>
      <PageHeader title={title} within={section}>
        <SavingNote state={state} />
        <CopyButton draft={draft} />
        <CardMenu name={card.more} onDelete={removeThis} />
        <WritingButton writing={writing} />
      </PageHeader>
      <div className="flex min-h-0 flex-1">
        {section && <CardList section={section} saved={listed} id={draft.id} name={draft.name} summary={draft.summary} />}
        <div {...scrolling} className="@container min-w-0 flex-1 overflow-y-auto outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
          <div className="mx-auto flex max-w-3xl flex-col gap-8 p-5 @xl:p-8">
            {writing ? <WrittenCard draft={draft} look={section?.look} heading={heading} focusName={naming} onNameFocused={settleName} change={change} changeText={changeText} /> : <ReadCard draft={draft} heading={heading} />}
          </div>
        </div>
      </div>
    </>
  );
}
