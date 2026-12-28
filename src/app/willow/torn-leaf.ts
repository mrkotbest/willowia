export class TornLeaf {
  readonly phase: number;

  x: number;

  y: number;

  turn: number;

  spin: number;

  length: number;

  constructor(y: number, phase: number) {
    this.phase = phase;
    this.x = 0;
    this.y = y;
    this.turn = 0;
    this.spin = 0;
    this.length = 0;
  }
}
