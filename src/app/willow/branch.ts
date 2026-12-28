import { Leaf } from './leaf.ts';
import { Point } from './point.ts';
import type { TornLeaves } from './torn-leaves.ts';
import type { Wind } from './wind.ts';

const NODES: number = 12;
const TOP: number = -14;
const FIRST: number = 14;
const LEAF_GAP: number = 11;
const GRAVITY: number = 1250;
const DRAG: number = 1.7;
const ROUNDS: number = 4;
const STIFFNESS: number = 0.1;
const RUSHING: number = 900;
const SIDEWAYS: number = 130;
const ABOVE: number = 200;
const CHANCE: number = 0.05;

// The share of the correction of a segment that moves its upper end; the lower end takes the rest.
const UPPER: number = 0.42;

// A willow branch: a chain of points that hangs from the top by its weight, with leaves along it.
export class Branch {
  private readonly anchor: number;

  private readonly segment: number;

  private readonly opacity: number;

  private readonly root: Point;

  private readonly tip: Point;

  private readonly joints: Point[] = [];

  private readonly leaves: Leaf[] = [];

  constructor(anchor: number, length: number, scale: number, opacity: number, random: () => number) {
    this.anchor = anchor;
    this.segment = length / (NODES - 1);
    this.root = new Point(anchor, TOP, 0);

    let tip: Point = this.root;

    for (let node: number = 1; node < NODES; node += 1) {
      tip = new Point(anchor, TOP + this.segment * node, DRAG * (0.7 + node / NODES));
      this.joints.push(tip);
    }

    this.tip = tip;

    const count: number = Math.floor((length - FIRST) / LEAF_GAP);

    for (let index: number = 0; index < count; index += 1) {
      const place: number = ((FIRST + index * LEAF_GAP) / length) * (NODES - 1);
      const node: number = Math.floor(place);
      const direction: number = random() > 0.5 ? 1 : -1;
      const angle: number = direction * (0.28 + random() * 0.5);
      const size: number = (19 + random() * 13) * scale;
      const phase: number = random() * Math.PI * 2;

      this.leaves.push(new Leaf(this.pointAt(node), this.pointAt(node + 1), place - node, angle, size, phase));
    }

    this.opacity = opacity * (0.72 + random() * 0.28);
  }

  step(passed: number, wind: Wind): void {
    this.carry(passed, wind);

    for (let round: number = 0; round < ROUNDS; round += 1) {
      this.hold();
    }
  }

  draw(context: CanvasRenderingContext2D, now: number): void {
    context.globalAlpha = this.opacity;
    this.drawTwig(context);
    context.beginPath();

    for (const leaf of this.leaves) {
      leaf.draw(context, now);
    }

    context.fill();
  }

  // Lets go of a leaf at the end of the branch when the puff is near.
  tear(x: number, y: number, torn: TornLeaves): void {
    const leaf = this.leaves.at(-1);

    if (leaf === undefined)
      return;

    const near: boolean = Math.abs(this.tip.x - x) < SIDEWAYS && this.tip.y > y - ABOVE;

    if (near && Math.random() < CHANCE) {
      torn.drop(this.tip.x, this.tip.y, Math.random() * 6, leaf.length);
    }
  }

  // The point of a node counted from the root; any node past the end is the tip.
  private pointAt(node: number): Point {
    return node === 0 ? this.root : (this.joints[node - 1] ?? this.tip);
  }

  // Moves the points by their weight and by the air around them, the thin end the most.
  private carry(passed: number, wind: Wind): void {
    for (const point of this.joints) {
      const x: number = point.x;
      const y: number = point.y;
      const speedX: number = (x - point.wasX) / passed;
      const speedY: number = (y - point.wasY) / passed;

      wind.feel(x, y);

      const pushX: number = (wind.x - speedX) * point.drag;
      const pushY: number = GRAVITY + (wind.y - speedY) * point.drag;

      point.rush = Math.min(1, Math.hypot(wind.x - speedX, wind.y - speedY) / RUSHING);
      point.wasX = x;
      point.wasY = y;
      point.x = x + (speedX + pushX * passed) * passed;
      point.y = y + (speedY + pushY * passed) * passed;
    }
  }

  // Keeps the length of every segment and a little of the stiffness of a twig.
  // What straightens a joint is taken from its neighbours in full, otherwise the branches start to swing by themselves.
  private hold(): void {
    let before: Point | undefined;
    let previous: Point = this.root;

    this.root.x = this.anchor;
    this.root.y = TOP;

    for (const point of this.joints) {
      const acrossX: number = point.x - previous.x;
      const acrossY: number = point.y - previous.y;
      const lack: number = 1 - this.segment / Math.max(0.001, Math.hypot(acrossX, acrossY));
      const share: number = previous === this.root ? 0 : UPPER;

      previous.x += acrossX * lack * share;
      previous.y += acrossY * lack * share;
      point.x -= acrossX * lack * (1 - share);
      point.y -= acrossY * lack * (1 - share);

      if (before !== undefined) {
        const bendX: number = (2 * previous.x - before.x - point.x) * STIFFNESS;
        const bendY: number = (2 * previous.y - before.y - point.y) * STIFFNESS;

        point.x += bendX;
        point.y += bendY;
        previous.x -= 2 * bendX;
        previous.y -= 2 * bendY;
        before.x += bendX;
        before.y += bendY;
      }

      before = previous;
      previous = point;
    }
  }

  private drawTwig(context: CanvasRenderingContext2D): void {
    let previous: Point | undefined;

    context.beginPath();
    context.moveTo(this.root.x, this.root.y);

    for (const point of this.joints) {
      if (previous !== undefined)
        context.quadraticCurveTo(previous.x, previous.y, (previous.x + point.x) / 2, (previous.y + point.y) / 2);

      previous = point;
    }

    context.lineTo(this.tip.x, this.tip.y);
    context.stroke();
  }
}
