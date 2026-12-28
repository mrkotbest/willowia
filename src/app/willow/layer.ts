import { Branch } from './branch.ts';
import { series } from './series.ts';

// How one layer of branches differs from the other: the far one is paler, denser and smaller.
export interface Layer {
  gap: number;
  opacity: number;
  size: number;
  seed: number;
}

// The widest the content of the page gets; beyond it the branches may hang low.
const CONTENT: number = 1280;
const SHORTEST: number = 70;
const READ: number = 0.8;

// Plants the branches of a layer along the whole width, the same every time for the same size of the window.
export function plant({ gap, opacity, size, seed }: Layer, width: number, height: number): Branch[] {
  const random = series(seed);
  const half: number = Math.min(CONTENT, width) / 2;
  const branches: Branch[] = [];

  for (let place: number = gap / 2; place < width + gap; place += gap) {
    const root: number = place + (random() - 0.5) * gap;
    // Short above what is read, long at the sides, where there is only sky.
    const side: number = Math.max(0, Math.abs(root - width / 2) / half - READ) * 2.4;
    const base: number = 0.09 + random() * 0.14;
    const extra: number = 0.2 + random() * 0.42;
    const length: number = Math.max(SHORTEST, height * (base + Math.min(1, side) * extra));

    branches.push(new Branch(root, length, size, opacity, random));
  }

  return branches;
}
