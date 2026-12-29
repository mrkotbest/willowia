'use client';

import { useState } from 'react';
import type { ExcerptedCard, ListedCard } from '../../books/card.ts';
import type { Section } from '../../books/section.ts';
import { refocusBeside } from '../../parts/refocus.ts';
import { SearchField } from '../../parts/search-field.tsx';
import { fill } from '../../texts/fill.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { AddCardButton } from '../cards/add-card-button.tsx';
import { CardOrderMenu } from '../cards/card-order-menu.tsx';
import { findCards } from '../cards/find-cards.ts';
import { CARD_ADDER, findMember } from '../cards/find-member.ts';
import { useCardList } from '../cards/use-card-list.ts';
import { useNewCard } from '../cards/use-new-card.ts';
import { PageHeader } from './page-header.tsx';
import { SectionCards } from './section-cards.tsx';
import { useBook } from './use-book.ts';

interface Properties {
  saved: Section;
  // In the order by hand, as the server has them.
  cards: ExcerptedCard[];
}

// The section with its cards, which can be found, put in order and moved. Another section is another page, which starts with an empty search.
export function SectionPage({ saved, cards: listed }: Properties) {
  const { card } = useTexts();
  const { book, changeSection } = useBook();
  const [query, search] = useState<string>('');
  // What is changed in the tree or in the settings shows here at once.
  const section = book.sections.find(function isOpen({ id }): boolean {
    return id === saved.id;
  }) ?? saved;
  const { cards, said, move, step, remove, hush } = useCardList(section, listed);
  const add = useNewCard(saved.id);
  const found = findCards(cards, query);
  const finding: string = fill(card.find, { name: section.name });
  const nothing: boolean = cards.length > 0 && found.length === 0;

  function find(wanted: string): void {
    search(wanted);
    hush();
  }

  function removeListed(listedCard: ListedCard): void {
    refocusBeside(findMember(listedCard.id)?.closest('li'), 'a', findMember);
    remove(listedCard);
  }

  function chooseOrder(order: Section['order']): void {
    changeSection(saved.id, { order });
  }

  return (
    <>
      <PageHeader title={section.name} count={cards.length}>
        <SearchField label={finding} value={query} onChange={find} className="w-56 max-sm:hidden" />
        {section.mark !== 'plot' && <CardOrderMenu order={section.order} onChoose={chooseOrder} />}
        <AddCardButton id={CARD_ADDER} kind="main" onClick={add} />
      </PageHeader>
      <div className="@container min-h-0 flex-1 overflow-y-auto">
        <div className="flex min-h-full flex-col gap-8 p-5 @xl:p-8">
          <SearchField label={finding} value={query} onChange={find} className="sm:hidden" />
          <SectionCards section={section} cards={cards} found={found} query={query} onAdd={add} onStep={step} onMove={move} onRemove={removeListed} />
        </div>
      </div>
      <p aria-live="polite" className="sr-only">{nothing ? fill(card.nothing, { query: query.trim() }) : said}</p>
    </>
  );
}
