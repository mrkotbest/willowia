import { Puff } from './puff.ts';

const MOST: number = 24;
const LIFE: number = 1.1;
const REACH: number = 90;
const SPREAD: number = 130;
const FASTEST: number = 760;
const CAUGHT: number = 0.77;
const CARRY: number = 0.45;
const FADING: number = 1.6;
const RISING: number = 4;
const CLAP_PUFFS: number = 8;
const RING: number = 40;

// The air over the window: a breeze, and the puffs that the pointer leaves, which fly on, widen and die down.
export class Wind {
  private readonly puffs: Puff[] = [];

  private next: number = 0;

  private time: number = 0;

  private gust: number = 0;

  // The air found by the last call of feel, so that nothing is created for each point.
  x: number = 0;

  y: number = 0;

  get now(): number {
    return this.time;
  }

  constructor() {
    for (let index: number = 0; index < MOST; index += 1) {
      this.puffs.push(new Puff(0, 0, 0, 0, LIFE));
    }
  }

  blow(x: number, y: number, speedX: number, speedY: number): void {
    const puff = this.puffs[this.next];

    if (puff === undefined)
      return;

    const share: number = CAUGHT * Math.min(1, FASTEST / Math.max(1, Math.hypot(speedX, speedY)));

    puff.x = x;
    puff.y = y;
    puff.speedX = speedX * share;
    puff.speedY = speedY * share;
    puff.age = 0;
    this.next = (this.next + 1) % MOST;
  }

  // A clap: air rushes away from one point to all sides.
  burst(x: number, y: number): void {
    for (let side: number = 0; side < CLAP_PUFFS; side += 1) {
      const angle: number = (side / CLAP_PUFFS) * Math.PI * 2;

      this.blow(x + Math.cos(angle) * RING, y + Math.sin(angle) * RING, Math.cos(angle) * FASTEST, Math.sin(angle) * FASTEST);
    }
  }

  step(passed: number): void {
    this.time += passed;
    // The breeze comes up from a calm, then rises and falls in waves that never quite repeat.
    this.gust = Math.min(1, this.time / RISING) * (0.55 + 0.45 * Math.sin(this.time * 0.31) * Math.sin(this.time * 0.13 + 1.7));

    for (const puff of this.puffs) {
      if (puff.age >= LIFE)
        continue;

      puff.age += passed;
      puff.x += puff.speedX * passed * CARRY;
      puff.y += puff.speedY * passed * CARRY;
      puff.speedX *= 1 - passed * FADING;
      puff.speedY *= 1 - passed * FADING;
    }
  }

  feel(x: number, y: number): void {
    this.x = this.gust * (42 * Math.sin(x * 0.0021 - this.time * 0.72) + 22 * Math.sin(x * 0.0073 + y * 0.004 - this.time * 1.9));
    this.y = 0;

    for (const puff of this.puffs) {
      if (puff.age >= LIFE)
        continue;

      const reach: number = REACH + (SPREAD * puff.age) / LIFE;
      const acrossX: number = x - puff.x;
      const acrossY: number = y - puff.y;
      const far: number = acrossX * acrossX + acrossY * acrossY;

      if (far > reach * reach * 4)
        continue;

      const share: number = Math.exp(-far / (reach * reach)) * (1 - puff.age / LIFE);

      this.x += puff.speedX * share;
      this.y += puff.speedY * share;
    }
  }
}
