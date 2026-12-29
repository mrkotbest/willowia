import type { CardChange } from '../../../books/card.ts';
import { toLine } from '../../../books/names.ts';
import type { TextChange } from '../../../books/text.ts';
import type { Written } from '../../../writing/written.ts';
import { findText } from './draft.ts';
import type { Draft, DraftText } from './draft.ts';

// The words of a text with what was read from them.
export interface Words {
  body: string;
  written: Written | null;
}

// What stands in a part of a card: a line, the words of a text, or whether it is removed.
export type Value = string | Words | boolean;

type Field = 'name' | 'words' | 'removed';

const FIELDS: Field[] = ['name', 'words', 'removed'];

// Parts of the card itself have the name of their field, and those of a text its identifier before it.
const BETWEEN: string = ' ';

export function nameWords(text: string): string {
  return nameOf(text, 'words');
}

// The parts that are not the same in both. A text that is the same object is not looked into.
export function listChanged(before: Draft, now: Draft): string[] {
  const texts = now.texts.filter(function isOther(text, place: number): boolean {
    return text !== before.texts[place];
  });

  return listParts({ ...now, texts }).filter(function isChanged(part: string): boolean {
    return !isEqual(readPart(now, part), readPart(before, part));
  });
}

function listParts({ texts }: Draft): string[] {
  return ['name', 'summary', ...texts.flatMap(function list({ id }): string[] {
    return FIELDS.map(function name(field: Field): string {
      return nameOf(id, field);
    });
  })];
}

export function readPart(draft: Draft, part: string): Value {
  const [id = '', field] = part.split(BETWEEN);

  if (field === undefined)
    return part === 'name' ? draft.name : draft.summary;

  const { name = '', body = '', written = null, removed = false } = findText(draft, id) ?? {};

  if (field === 'words')
    return { body, written };

  return field === 'name' ? name : removed;
}

export function withPart(draft: Draft, part: string, value: Value): Draft {
  const [id = '', field] = part.split(BETWEEN);

  if (field === undefined)
    return { ...draft, [part]: value };

  const texts = draft.texts.map(function put(text): DraftText {
    if (text.id !== id)
      return text;

    return { ...text, ...(field === 'words' ? value as Words : { [field]: value }) };
  });

  return { ...draft, texts };
}

// Whether the part belongs to a text of which the server says no more than that it is gone.
export function isUnheard(known: Draft, part: string): boolean {
  const [id = '', field] = part.split(BETWEEN);

  return field !== undefined && field !== 'removed' && (findText(known, id)?.removed ?? false);
}

// What is saved of a value, as text: of a line without the spaces at its ends.
export function textOf(value: Value): string {
  if (typeof value === 'object')
    return value.body;

  return typeof value === 'string' ? toLine(value) : String(value);
}

export function trim(value: Value): Value {
  return typeof value === 'string' ? toLine(value) : value;
}

// Whether both are saved as the same.
export function isSame(one: Value, other: Value): boolean {
  return textOf(one) === textOf(other);
}

// Whether both also look the same while the author writes.
export function isEqual(one: Value, other: Value): boolean {
  if (typeof one === 'object' && typeof other === 'object')
    return one.body === other.body && one.written === other.written;

  return one === other;
}

export function toChange(values: ReadonlyMap<string, Value>): CardChange {
  const change: CardChange = {};
  const texts = new Map<string, TextChange>();

  for (const [part, value] of values) {
    const [id = '', field] = part.split(BETWEEN);
    const said: string | boolean = typeof value === 'boolean' ? value : textOf(value);

    if (field === undefined)
      Object.assign(change, { [part]: said });
    else
      texts.set(id, { ...(texts.get(id) ?? { id }), [field === 'words' ? 'body' : field]: said });
  }

  return texts.size === 0 ? change : { ...change, texts: [...texts.values()] };
}

function nameOf(text: string, field: Field): string {
  return `${text}${BETWEEN}${field}`;
}
