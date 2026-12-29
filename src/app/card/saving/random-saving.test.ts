import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CardScene, withoutRemoved } from '../../../../tools/card-scene.ts';

const RUNS: number = 1000;
const STEPS: number = 40;

// So much of a text that it is not sent whole.
const LONG: string = 'Ветер стих. '.repeat(2600);
const LONG_RUNS: number = 40;

// More than it takes to save everything once the connection holds.
const LAST_ROUNDS: number = 40;

beforeEach(function () {
  vi.useFakeTimers();
  vi.spyOn(console, 'error').mockImplementation(function hush(): void {});
  vi.spyOn(console, 'info').mockImplementation(function hush(): void {});
});

afterEach(function () {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function play(seed: number, shared: boolean, beginning: string): Promise<CardScene> {
  const scene = new CardScene(seed, shared, beginning);

  vi.stubGlobal('fetch', scene.post.bind(scene));

  for (let count: number = 0; count < STEPS; count += 1) {
    await vi.advanceTimersByTimeAsync(scene.step());
  }

  // From here on the connection holds, and everything has the time it takes.
  for (let round: number = 0; round < LAST_ROUNDS && !scene.isAtRest(); round += 1) {
    for (let answers: number = 0; answers < 12; answers += 1) {
      scene.serve();
      await vi.advanceTimersByTimeAsync(0);
    }

    scene.look();
    scene.saveAgain();
    await vi.advanceTimersByTimeAsync(2000);
  }

  return scene;
}

describe.each([
  ['a card', '', RUNS],
  ['a card with long texts', LONG, LONG_RUNS],
])('%s over a connection that loses messages and answers', function (_: string, beginning: string, runs: number) {
  it('ends with the words of the author on the page and on the server', async function () {
    for (let seed: number = 1; seed <= runs; seed += 1) {
      const scene = await play(seed, false, beginning);

      expect(scene.isAtRest(), `Run ${seed} comes to rest`).toBe(true);
      expect(scene.readServer(), `The server after run ${seed}`).toEqual(scene.meant);
      expect(scene.readPage(), `The page after run ${seed}`).toEqual(withoutRemoved(scene.meant));
    }
  });

  it('ends with words of one of the two when another computer writes too, and never with words the author has taken back', async function () {
    for (let seed: number = 1; seed <= runs; seed += 1) {
      const scene = await play(seed, true, beginning);
      const words = scene.readServer();

      expect(scene.isAtRest(), `Run ${seed} comes to rest`).toBe(true);

      // Of the other computer it need not be the last, where that was written over before a page had read it.
      for (const [part, said] of words) {
        expect([scene.meant.get(part), ...scene.others.get(part) ?? []], `The part ${part} after run ${seed}`).toContain(said);
      }

      scene.look();
      expect(scene.readPage(), `The page after run ${seed}`).toEqual(withoutRemoved(words));
    }
  });
});
