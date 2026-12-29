'use client';

import { SearchXIcon } from 'lucide-react';
import type { ExcerptedCard } from '../../books/card.ts';
import type { Section } from '../../books/section.ts';
import { EmptyNote } from '../../parts/empty-note.tsx';
import { fill } from '../../texts/fill.ts';
import { useTexts } from '../../texts/use-texts.ts';
import { AddCardButton } from '../cards/add-card-button.tsx';
import { CardGrid } from '../cards/card-grid.tsx';
import type { Move, Remove, Step } from '../cards/card-member.ts';
import { SECTION_ICONS } from '../section-icons.ts';

interface Properties {
  section: Section;
  // All the cards of the section and those of them that the search found.
  cards: ExcerptedCard[];
  found: ExcerptedCard[];
  query: string;
  onAdd: () => void;
  onStep: Step;
  onMove: Move;
  onRemove: Remove;
}

// What the section shows under its header: its cards, what the search found among them, or what to do when there are none.
export function SectionCards({ section, cards, found, query, onAdd, onStep, onMove, onRemove }: Properties) {
  const { card } = useTexts();

  if (cards.length === 0) {
    return (
      <EmptyNote icon={SECTION_ICONS[section.icon]} title={card.empty} lead={card.emptyLead}>
        <AddCardButton kind="outline" onClick={onAdd} />
      </EmptyNote>
    );
  }

  if (found.length === 0)
    return <EmptyNote icon={SearchXIcon} title={fill(card.nothing, { query: query.trim() })} />;

  return <CardGrid name={section.name} look={section.look} cards={found} movable={found.length === cards.length} onStep={onStep} onMove={onMove} onRemove={onRemove} />;
}
