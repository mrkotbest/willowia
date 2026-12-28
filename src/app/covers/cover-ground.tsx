import type { Drawing } from '../../books/drawings.ts';
import { ARTWORKS } from './artworks.tsx';

// What a cover shows without its name; it fills the element around it.
export function CoverGround({ drawing }: { drawing: Drawing }) {
  const { ground, drawing: picture } = ARTWORKS[drawing];

  return (
    <span className="absolute inset-0" style={{ background: ground }}>
      <svg viewBox="0 0 300 450" preserveAspectRatio="xMidYMin slice" aria-hidden="true" className="block size-full">
        {picture}
      </svg>
    </span>
  );
}
