const MULTIPLIER: number = 16807;
const MODULUS: number = 2147483647;

// Numbers that look random but are the same every time, so that a drawing never changes.
export function series(seed: number): () => number {
  let state: number = seed;

  return function next(): number {
    state = (state * MULTIPLIER) % MODULUS;

    return state / MODULUS;
  };
}
