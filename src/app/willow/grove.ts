import type { Branch } from './branch.ts';
import { plant } from './layer.ts';
import type { Layer } from './layer.ts';
import { TornLeaves } from './torn-leaves.ts';
import { Wind } from './wind.ts';

const TEARING_SPEED: number = 640;
const BELOW: number = 40;

const LAYERS: Layer[] = [
  { gap: 25, opacity: 0.26, size: 0.8, seed: 31 },
  { gap: 38, opacity: 0.86, size: 1.05, seed: 77 },
];

export class Grove {
  private readonly wind = new Wind();

  private readonly branches: Branch[] = [];

  private readonly torn: TornLeaves;

  constructor(width: number, height: number) {
    this.torn = new TornLeaves(height + BELOW);

    for (const layer of LAYERS) {
      this.branches.push(...plant(layer, width, height));
    }
  }

  // A fast pointer lets go of a leaf now and then.
  blow(x: number, y: number, speedX: number, speedY: number): void {
    this.wind.blow(x, y, speedX, speedY);

    if (Math.hypot(speedX, speedY) > TEARING_SPEED)
      this.tear(x, y);
  }

  burst(x: number, y: number): void {
    this.wind.burst(x, y);
    this.tear(x, y);
  }

  step(passed: number): void {
    this.wind.step(passed);

    for (const branch of this.branches) {
      branch.step(passed, this.wind);
    }

    this.torn.step(passed, this.wind);
  }

  draw(context: CanvasRenderingContext2D): void {
    for (const branch of this.branches) {
      branch.draw(context, this.wind.now);
    }

    this.torn.draw(context);
  }

  private tear(x: number, y: number): void {
    for (const branch of this.branches) {
      branch.tear(x, y, this.torn);
    }
  }
}
