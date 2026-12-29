import { LONGEST_SUMMARY, MOST_TEXTS } from '../books/card.ts';
import type { CardChange } from '../books/card.ts';
import { isIdentifier } from '../books/identifier.ts';
import { LONGEST_NAME, toLine } from '../books/names.ts';
import { LONGEST_HEADING, LONGEST_TEXT, toBody } from '../books/text.ts';
import type { Splice, TextChange } from '../books/text.ts';
import { DEEPEST, nestsTooDeep } from '../writing/limits.ts';
import { MissingText } from './missing-text.ts';
import { UnusableValue } from './unusable-value.ts';

// A change comes from a browser, so nothing in it is trusted for its kind. Unknown keys are left out.
export function requireCardChange(change: unknown): CardChange & { texts: TextChange[] } {
  const given = requireRecord('change', change);
  const texts: unknown = given.texts;

  if (texts !== undefined && (!Array.isArray(texts) || texts.length > MOST_TEXTS))
    throw new UnusableValue(`The texts have to be a list of at most ${MOST_TEXTS}`);

  return {
    name: requireLine('name', given.name, LONGEST_NAME),
    summary: requireLine('summary', given.summary, LONGEST_SUMMARY),
    texts: (texts ?? []).map(requireText),
  };
}

// The words of a text as they can be kept, whether they came whole or were made by putting some in place of others.
export function requireBody(body: string): string {
  if (body.length > LONGEST_TEXT)
    throw new UnusableValue(`A text can hold at most ${LONGEST_TEXT} characters`);

  if (toBody(body) !== body)
    throw new UnusableValue('The words hold signs that cannot be kept: line ends have to be \\n, and no sign without a shape is allowed except a tab');

  if (nestsTooDeep(body))
    throw new UnusableValue(`Lists and quotes can stand at most ${DEEPEST} deep inside one another`);

  return body;
}

function requireText(text: unknown): TextChange {
  const given = requireRecord('text', text);
  const { id, body, removed } = given;

  if (!isIdentifier(id))
    throw new MissingText();

  if (removed !== undefined && typeof removed !== 'boolean')
    throw new UnusableValue('Whether a text is removed has to be true or false');

  return {
    id: id.toLowerCase(),
    name: requireLine('heading', given.name, LONGEST_HEADING),
    body: requireWords(body),
    removed,
  };
}

function requireWords(body: unknown): string | Splice | undefined {
  if (body === undefined)
    return undefined;

  if (typeof body === 'string')
    return requireBody(body);

  const { over, from, rest, words } = requireRecord('body', body);

  if (!Array.isArray(over) || !over.every(Number.isInteger) || !Number.isInteger(from) || !Number.isInteger(rest) || typeof words !== 'string')
    throw new UnusableValue('The body has to be the words, or the words put in place of others: over (the fingerprints of the words they are made for), from and rest (how many characters stay at the beginning and at the end) and words');

  return { over: over as number[], from: from as number, rest: rest as number, words };
}

function requireLine(what: string, value: unknown, longest: number): string | undefined {
  if (value === undefined)
    return undefined;

  const line: string | undefined = typeof value === 'string' ? toLine(value) : undefined;

  if (line === undefined || line.length > longest)
    throw new UnusableValue(`The ${what} has to be one line of at most ${longest} characters`);

  return line;
}

function requireRecord(what: string, value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value))
    throw new UnusableValue(`The ${what} has to be an object`);

  return value as Record<string, unknown>;
}
