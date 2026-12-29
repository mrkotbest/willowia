import type { Language } from '../settings/language.ts';
import { card as englishCard } from './en/card.ts';
import { missing as englishMissing } from './en/missing.ts';
import { settings as englishSettings } from './en/settings.ts';
import { shelf as englishShelf } from './en/shelf.ts';
import { site as englishSite } from './en/site.ts';
import { trash as englishTrash } from './en/trash.ts';
import { tree as englishTree } from './en/tree.ts';
import { card as russianCard } from './ru/card.ts';
import { missing as russianMissing } from './ru/missing.ts';
import { settings as russianSettings } from './ru/settings.ts';
import { shelf as russianShelf } from './ru/shelf.ts';
import { site as russianSite } from './ru/site.ts';
import { trash as russianTrash } from './ru/trash.ts';
import { tree as russianTree } from './ru/tree.ts';

const english = { language: 'en' as Language, card: englishCard, missing: englishMissing, settings: englishSettings, shelf: englishShelf, site: englishSite, trash: englishTrash, tree: englishTree };

export type Texts = typeof english;

// What the parts of a page that run in the browser say.
export const INTERFACE: Record<Language, Texts> = {
  en: english,
  ru: { language: 'ru', card: russianCard, missing: russianMissing, settings: russianSettings, shelf: russianShelf, site: russianSite, trash: russianTrash, tree: russianTree },
};
