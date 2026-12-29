import { isIdentifier } from '../books/identifier.ts';
import { LANGUAGES } from './language.ts';

// Stands for no language of the author's own: the browser decides.
export const AUTOMATIC = 'automatic' as const;

// What the author chooses from a list, each with what is offered, in the order it is shown.
export const CHOICES = {
  language: [...LANGUAGES, AUTOMATIC],
  theme: ['light', 'dark', 'system'],
  colour: ['willow', 'dusk', 'berry'],
  typeface: ['golos', 'onest', 'source'],
  size: ['14', '16', '18', '20'],
  tree: ['shown', 'hidden'],
} as const;

// How wide the tree of a book can be, in pixels.
export const TREE_WIDTH = { least: 200, usual: 272, most: 420 };

// How wide the list of cards beside an open card can be, in pixels.
export const LIST_WIDTH = { least: 200, usual: 288, most: 480 };

// Stands for no book: the shelf then shows the one changed last.
export const NO_BOOK: string = '';

type Listed = { [Name in keyof typeof CHOICES]: (typeof CHOICES)[Name][number] };

// Everything one browser remembers for the whole site.
export interface Choices extends Listed {
  treeWidth: string;
  listWidth: string;
  // The book in the showcase of the shelf: the one entered or taken last.
  book: string;
}

export type Setting = keyof Choices;

export const FIRST_VISIT: Choices = { language: AUTOMATIC, theme: 'dark', colour: 'dusk', typeface: 'golos', size: '16', tree: 'shown', treeWidth: String(TREE_WIDTH.usual), listWidth: String(LIST_WIDTH.usual), book: NO_BOOK };

export function isSetting(name: string): name is Setting {
  return Object.hasOwn(FIRST_VISIT, name);
}

export function isChoice<Name extends Setting>(name: Name, value: unknown): value is Choices[Name] {
  if (name === 'treeWidth')
    return isWidth(TREE_WIDTH, value);

  if (name === 'listWidth')
    return isWidth(LIST_WIDTH, value);

  if (name === 'book')
    return value === NO_BOOK || isIdentifier(value);

  const offered: Partial<Record<Setting, readonly unknown[]>> = CHOICES;

  return offered[name]?.includes(value) ?? false;
}

function isWidth({ least, most }: { least: number; most: number }, value: unknown): boolean {
  const width: number = Number(value);

  return String(width) === value && Number.isInteger(width) && width >= least && width <= most;
}
