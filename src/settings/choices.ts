import { LANGUAGES } from './language.ts';

// Stands for no language of the author's own: the browser decides.
export const AUTOMATIC = 'automatic' as const;

// Everything the author sets for the whole site, each with what is offered, in the order it is shown.
export const CHOICES = {
  language: [...LANGUAGES, AUTOMATIC],
  theme: ['light', 'dark', 'system'],
  colour: ['willow', 'dusk', 'berry'],
  typeface: ['golos', 'onest', 'source'],
  size: ['14', '16', '18', '20'],
} as const;

export type Setting = keyof typeof CHOICES;

export type Choices = { [Name in Setting]: (typeof CHOICES)[Name][number] };

export const FIRST_VISIT: Choices = { language: AUTOMATIC, theme: 'dark', colour: 'dusk', typeface: 'golos', size: '16' };

export function isSetting(name: string): name is Setting {
  return Object.hasOwn(CHOICES, name);
}

export function isChoice<Name extends Setting>(name: Name, value: unknown): value is Choices[Name] {
  const offered: readonly unknown[] = CHOICES[name];

  return offered.includes(value);
}
