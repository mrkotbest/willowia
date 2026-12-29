import { textOf } from './parts.ts';
import type { Value } from './parts.ts';
import { joinWords, onlyWords } from './possible-words.ts';
import type { PossibleWords } from './possible-words.ts';

// What messages without an answer may have left on the server, by the part.
export type Traces = ReadonlyMap<string, PossibleWords>;

export function toTraces(values: ReadonlyMap<string, { value: Value }>): Traces {
  return new Map([...values].map(function trace([part, { value }]): [string, PossibleWords] {
    return [part, onlyWords(textOf(value))];
  }));
}

export function joinTraces(all: Traces[]): Traces {
  const joined = new Map<string, PossibleWords>();

  for (const traces of all) {
    for (const [part, possible] of traces) {
      const before = joined.get(part);

      joined.set(part, before ? joinWords(before, possible) : possible);
    }
  }

  return joined;
}
