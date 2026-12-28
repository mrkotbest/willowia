import { outline } from './outline.ts';
import { TornLeaf } from './torn-leaf.ts';
import type { Wind } from './wind.ts';

const MOST: number = 40;
const FALL: number = 46;
const OPACITY: number = 0.75;

// Keeps the rocking of neighbouring leaves out of step.
const SPACING: number = 5;

// Leaves torn off by a strong puff: they drift with the air, turn over and leave at the bottom.
export class TornLeaves {
  private readonly leaves: TornLeaf[] = [];

  private readonly bottom: number;

  private next: number = 0;

  constructor(bottom: number) {
    this.bottom = bottom;

    for (let index: number = 0; index < MOST; index += 1) {
      this.leaves.push(new TornLeaf(bottom + 1, index * SPACING));
    }
  }

  // When too many are in the air, the one that has been there longest is taken over.
  drop(x: number, y: number, angle: number, length: number): void {
    const leaf = this.leaves[this.next];

    if (leaf === undefined)
      return;

    leaf.x = x;
    leaf.y = y;
    leaf.turn = angle;
    leaf.spin = (Math.random() - 0.5) * 5;
    leaf.length = length;
    this.next = (this.next + 1) % MOST;
  }

  step(passed: number, wind: Wind): void {
    for (const leaf of this.leaves) {
      if (leaf.y > this.bottom)
        continue;

      wind.feel(leaf.x, leaf.y);

      const rocking: number = Math.sin(wind.now * 2.4 + leaf.phase);

      leaf.x += (wind.x * 0.5 + rocking * 34) * passed;
      leaf.y += (FALL + wind.y * 0.4 - Math.abs(rocking) * 14) * passed;
      leaf.turn += (leaf.spin + rocking) * passed;
    }
  }

  draw(context: CanvasRenderingContext2D): void {
    context.globalAlpha = OPACITY;
    context.beginPath();

    for (const leaf of this.leaves) {
      if (leaf.y <= this.bottom)
        outline(context, leaf.x, leaf.y, leaf.turn, leaf.length);
    }

    context.fill();
  }
}
