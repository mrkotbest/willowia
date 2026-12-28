import { series } from '../willow/series.ts';

const BRANCHES: number = 13;
const SEED: number = 11;
const LEAF_SEED: number = 20;
const ROOT_FROM: number = 6;
const ROOT_STEP: number = 25;
const ROOT_SPREAD: number = 10;
const LENGTH_FROM: number = 110;
const LENGTH_SPREAD: number = 170;
const SWAY_SPREAD: number = 46;
const TWIG_TOP: number = -10;
const FIRST_LEAF: number = 0.06;
const LEAF_GAP: number = 11;
const TURN_FROM: number = 16;
const TURN_SPREAD: number = 28;
const SIZE_FROM: number = 0.8;
const SIZE_SPREAD: number = 0.5;
const HALF: number = 0.5;
const TIP_SHARE: number = 0.7;
const DEGREE: number = Math.PI / 180;
const PRECISION: number = 10;

// A leaf hanging straight down from its stalk, as the points of two curves.
const LEAF: [number, number][] = [[0, 0], [3.6, 9], [0, 25], [-3.6, 9], [0, 0]];

interface Willow {
  twigs: string;
  leaves: string;
}

function round(value: number): number {
  return Math.round(value * PRECISION) / PRECISION;
}

// The leaf is moved, turned and scaled here and not by an attribute, so that all of them fit in one path.
function leafAt(x: number, y: number, angle: number, size: number): string {
  const cos: number = Math.cos(angle) * size;
  const sin: number = Math.sin(angle) * size;
  const points: string[] = [];

  for (const [across, down] of LEAF) {
    points.push(`${round(x + cos * across - sin * down)} ${round(y + sin * across + cos * down)}`);
  }

  const [start, ...rest] = points;

  return `M${start}Q${rest.join(' ')}`;
}

function twigOf(x: number, length: number, sway: number): string {
  return `M${round(x)} ${TWIG_TOP}Q${round(x + sway)} ${round(length / 2)} ${round(x + TIP_SHARE * sway)} ${round(length)}`;
}

function leavesOf(x: number, length: number, sway: number, seed: number): string {
  const random = series(seed);
  const leaves: string[] = [];

  for (let along: number = FIRST_LEAF; along < 1; along += LEAF_GAP / length) {
    const bend: number = 2 * along * (1 - along) * sway + along * along * sway * TIP_SHARE;
    const side: number = random() > HALF ? 1 : -1;
    const angle: number = side * (TURN_FROM + random() * TURN_SPREAD) * DEGREE;
    const size: number = SIZE_FROM + random() * SIZE_SPREAD;

    leaves.push(leafAt(x + bend, along * length, angle, size));
  }

  return leaves.join('');
}

function draw(): Willow {
  const random = series(SEED);
  const twigs: string[] = [];
  const leaves: string[] = [];

  for (let index: number = 0; index < BRANCHES; index += 1) {
    const x: number = ROOT_FROM + index * ROOT_STEP + random() * ROOT_SPREAD;
    const length: number = LENGTH_FROM + random() * LENGTH_SPREAD;
    const sway: number = (random() - HALF) * SWAY_SPREAD;

    twigs.push(twigOf(x, length, sway));
    leaves.push(leavesOf(x, length, sway, LEAF_SEED + index));
  }

  return { twigs: twigs.join(''), leaves: leaves.join('') };
}

// The willow of every cover is the same, so it is worked out once when the module loads.
export const WILLOW: Willow = draw();
