import type { Language } from '../settings/language.ts';
import { fill } from './fill.ts';

type Forms = Record<'one' | 'few' | 'many' | 'other', string>;

// "1 card" or "5 cards", by the plurals of the language.
export function countOf(count: number, forms: Forms, language: Language): string {
  const rule: Intl.LDMLPluralRule = new Intl.PluralRules(language).select(count);

  return fill(rule in forms ? forms[rule as keyof Forms] : forms.other, { count });
}
