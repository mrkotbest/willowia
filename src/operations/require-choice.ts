import { UnknownChoice } from './unknown-choice.ts';

// A browser sends whatever it likes, so a value is looked for in its list instead of being trusted for its type.
export function requireChoice<Choice extends string>(what: string, choices: readonly Choice[], value: unknown): Choice {
  const found = choices.find(function matches(choice: Choice): boolean {
    return choice === value;
  });

  if (found === undefined)
    throw new UnknownChoice(what, choices);

  return found;
}

// For what a change may leave unnamed.
export function requireOptionalChoice<Choice extends string>(what: string, choices: readonly Choice[], value: unknown): Choice | undefined {
  return value === undefined ? undefined : requireChoice(what, choices, value);
}
