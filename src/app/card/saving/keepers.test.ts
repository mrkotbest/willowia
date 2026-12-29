import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CardKeeper } from './card-keeper.ts';
import type { Draft } from './draft.ts';
import { isAtRisk, openKeeper } from './keepers.ts';

// 40 KB, so that one such passage has room beside the page and two do not.
const PASSAGE: string = 'a'.repeat(40_000);

beforeEach(function () {
  vi.useFakeTimers();

  for (const name of ['window', 'document']) {
    vi.stubGlobal(name, { addEventListener: ignore });
  }

  vi.stubGlobal('addEventListener', ignore);
  vi.stubGlobal('BroadcastChannel', undefined);
  vi.stubGlobal('fetch', function wait(): Promise<Response> {
    return new Promise<Response>(ignore);
  });
});

afterEach(function () {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function ignore(): void {}

function open(id: string): CardKeeper {
  return openKeeper('book', { id, section: 'section', name: 'Anna', summary: '', revision: 1, texts: [] });
}

function summarise(keeper: CardKeeper, summary: string): void {
  keeper.change(function put(draft: Draft): Draft {
    return { ...draft, summary };
  });
}

describe('what waits on several cards', function () {
  it('shares the room a browser has for messages of a page that is closed', function () {
    expect(isAtRisk()).toBe(false);
    summarise(open('one'), PASSAGE);
    expect(isAtRisk()).toBe(false);
    summarise(open('two'), PASSAGE);
    expect(isAtRisk()).toBe(true);
  });
});
