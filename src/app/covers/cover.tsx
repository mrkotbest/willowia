import { cn } from 'cn';
import type { Drawing } from '../../books/drawings.ts';
import { ARTWORKS } from './artworks.tsx';
import { CoverGround } from './cover-ground.tsx';

interface Properties {
  name: string;
  drawing: Drawing;
  className?: string;
}

// Its name always stands beside it too, so a screen reader is not told it twice.
// The padding of the name leaves the marks and tails of letters the room that the line height does not.
export function Cover({ name, drawing, className }: Properties) {
  return (
    <span aria-hidden="true" className={cn('relative block aspect-2/3 overflow-hidden rounded-l-[2px] rounded-r-[5px] text-left @container', className)} style={{ color: ARTWORKS[drawing].ink }}>
      <CoverGround drawing={drawing} />
      <span className="absolute inset-x-[11cqw] bottom-[calc(10cqw-0.1em)] line-clamp-6 py-[0.1em] text-[13cqw] leading-[1.08] font-semibold tracking-[-0.015em] text-balance break-words">{name}</span>
      <span className="absolute inset-y-0 left-0 w-[7cqw] bg-linear-to-r from-black/25 via-black/5 to-transparent" />
    </span>
  );
}
