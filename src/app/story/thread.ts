import { HEIGHT, PLACES, WIDTH } from './story.ts';
import type { Link } from './story.ts';

// How far a thread is pulled aside, as a share of its length.
const PULL: number = 0.12;
const MIDDLE: number = 0.5;

interface Thread {
  path: string;
  // Where its words lie, in shares of the room.
  left: string;
  top: string;
}

export function drawThread({ from, to, place = MIDDLE }: Link): Thread {
  const start = PLACES[from];
  const end = PLACES[to];
  const pulled = {
    x: (start.x + end.x) / 2 + (end.y - start.y) * PULL,
    y: (start.y + end.y) / 2 + (start.x - end.x) * PULL,
  };
  // What each of the three points of the curve adds to a place on it.
  const [first, second, third]: [number, number, number] = [(1 - place) ** 2, 2 * place * (1 - place), place ** 2];

  return {
    path: `M${start.x} ${start.y}Q${pulled.x} ${pulled.y} ${end.x} ${end.y}`,
    left: `${((first * start.x + second * pulled.x + third * end.x) / WIDTH) * 100}%`,
    top: `${((first * start.y + second * pulled.y + third * end.y) / HEIGHT) * 100}%`,
  };
}
