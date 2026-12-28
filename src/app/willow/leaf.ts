import { outline } from './outline.ts';
import type { Point } from './point.ts';

const FLUTTER: number = 7;
const LITTLE: number = 0.04;
const MORE: number = 0.55;

// A leaf hangs from the stretch of a branch between two points and follows it.
export class Leaf {
  private readonly from: Point;

  private readonly to: Point;

  private readonly share: number;

  private readonly angle: number;

  private readonly phase: number;

  readonly length: number;

  constructor(from: Point, to: Point, share: number, angle: number, length: number, phase: number) {
    this.from = from;
    this.to = to;
    this.share = share;
    this.angle = angle;
    this.length = length;
    this.phase = phase;
  }

  draw(context: CanvasRenderingContext2D, now: number): void {
    const alongX: number = this.to.x - this.from.x;
    const alongY: number = this.to.y - this.from.y;
    const flutter: number = Math.sin(now * FLUTTER + this.phase) * (LITTLE + this.to.rush * MORE);
    const angle: number = Math.atan2(alongX, alongY) + this.angle + flutter;

    outline(context, this.from.x + alongX * this.share, this.from.y + alongY * this.share, angle, this.length);
  }
}
