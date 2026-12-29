import type { ExcerptedCard } from '../../books/card.ts';
import type { Look } from '../../books/section.ts';
import type { Move, Remove, Step } from './card-member.ts';
import { CardSlip } from './card-slip.tsx';
import { CardTile } from './card-tile.tsx';

interface Properties {
  // The name of the section.
  name: string;
  look: Look;
  cards: ExcerptedCard[];
  // Nothing moves while a search hides some of the cards.
  movable: boolean;
  onStep: Step;
  onMove: Move;
  onRemove: Remove;
}

const LOOKS: Record<Look, string> = {
  portraits: 'grid-cols-2 gap-x-5 gap-y-7 @xl:grid-cols-3 @4xl:grid-cols-4 @7xl:grid-cols-6 @min-[1760px]:grid-cols-8',
  slips: 'grid-cols-1 gap-4 @xl:grid-cols-2 @4xl:grid-cols-3 @7xl:grid-cols-4 @min-[1760px]:grid-cols-6',
};

// The cards of a section as portraits or as slips of words; the columns depend on the width of the page.
export function CardGrid({ name, look, cards, movable, onStep, onMove, onRemove }: Properties) {
  return (
    <ul aria-label={name} className={`grid ${LOOKS[look]}`}>
      {cards.map(function draw(card: ExcerptedCard, place: number) {
        const Member = look === 'portraits' ? CardTile : CardSlip;

        return <Member key={card.id} card={card} place={place} count={cards.length} movable={movable} onStep={onStep} onMove={onMove} onRemove={onRemove} />;
      })}
    </ul>
  );
}
