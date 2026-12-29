'use client';

import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { UIEvent } from 'react';
import type { ListedCard } from '../../books/card.ts';
import type { Section } from '../../books/section.ts';
import { ColumnEdge } from '../../parts/column-edge.tsx';
import { SearchField } from '../../parts/search-field.tsx';
import { useColumnWidth } from '../../parts/use-column-width.ts';
import { LIST_WIDTH } from '../../settings/choices.ts';
import { fill } from '../../texts/fill.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { findCards } from '../cards/find-cards.ts';
import { useCardList } from '../cards/use-card-list.ts';
import { CardListRow } from './card-list-row.tsx';
import { useListPlace } from './list-place.ts';

interface Properties {
  section: Section;
  // As they were read, in the order by hand.
  saved: ListedCard[];
  // The open card as it stands on the page, which may be ahead of what the list was read with.
  id: string;
  name: string;
  summary: string;
}

// The cards of the section beside the one that is open, from 1024 px of the window.
export const CardList = memo(function CardList({ section, saved, id, name, summary }: Properties) {
  const { card, tree } = useTexts();
  const { width, move, settle } = useColumnWidth('listWidth');
  const place = useListPlace();
  const { cards: ordered, said, move: moveCard, step, hush } = useCardList(section, saved);
  const cards = ordered.map(function show(listed: ListedCard): ListedCard {
    return listed.id === id ? { ...listed, name, summary } : listed;
  });
  const [query, search] = useState<string>(function recall(): string {
    const { query: remembered } = place.recall(section.id);

    // A search that hides the open card would leave the list with nothing marked.
    if (findCards(cards, remembered).some(function isOpen(listed: ListedCard): boolean {
      return listed.id === id;
    }))
      return remembered;

    place.keep(section.id, { query: '' });

    return '';
  });
  const list = useRef<HTMLUListElement>(null);
  const found = findCards(cards, query);
  const nothing: string = found.length === 0 ? fill(card.nothing, { query: query.trim() }) : '';

  // The list has been made anew with the page of each card, and goes back to where it was left.
  useLayoutEffect(function restore(): void {
    if (list.current)
      list.current.scrollTop = place.recall(section.id).scroll;
  }, [place, section.id]);

  // A list that is gone has no place to be kept at.
  useEffect(function forget(): void {
    if (nothing !== '')
      place.keep(section.id, { scroll: 0 });
  }, [nothing, place, section.id]);

  function type(wanted: string): void {
    search(wanted);
    hush();
    place.keep(section.id, { query: wanted });
  }

  function scroll(event: UIEvent<HTMLUListElement>): void {
    place.keep(section.id, { scroll: event.currentTarget.scrollTop });
  }

  return (
    <aside aria-label={section.name} style={{ width }} className="relative hidden shrink-0 flex-col border-r lg:flex">
      <div className="p-2">
        <SearchField label={fill(card.find, { name: section.name })} value={query} onChange={type} />
      </div>
      {nothing === ''
        ? (
          <ul ref={list} onScroll={scroll} className="mr-2 min-h-0 flex-1 overflow-y-auto pb-2 pl-2">
            {found.map(function draw(listed: ListedCard, at: number) {
              return <CardListRow key={listed.id} card={listed} place={at} count={found.length} look={section.look} current={listed.id === id} movable={found.length === cards.length} onStep={step} onMove={moveCard} />;
            })}
          </ul>
        )
        : (
          <p className="px-4 py-2 text-sm text-muted-foreground">{nothing}</p>
        )}
      <p aria-live="polite" className="sr-only">{nothing === '' ? said : nothing}</p>
      <ColumnEdge name={tree.width} width={width} {...LIST_WIDTH} onMove={move} onSettle={settle} />
    </aside>
  );
});
