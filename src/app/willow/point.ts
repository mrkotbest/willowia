// One joint of a branch, with where it was a step ago, from which its speed follows.
export class Point {
  readonly drag: number;

  x: number;

  y: number;

  wasX: number;

  wasY: number;

  // How hard the air moved past the point in the last step, from 0 to 1.
  rush: number = 0;

  constructor(x: number, y: number, drag: number) {
    this.drag = drag;
    this.x = x;
    this.y = y;
    this.wasX = x;
    this.wasY = y;
  }
}
