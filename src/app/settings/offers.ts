import { MonitorIcon, MoonIcon, SunIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Choice } from '../../parts/choice.ts';
import { AUTOMATIC, CHOICES } from '../../settings/choices.ts';
import type { Choices } from '../../settings/choices.ts';
import type { Texts } from '../../texts/interface.ts';

export const THEME_ICONS: Record<Choices['theme'], LucideIcon> = { light: SunIcon, dark: MoonIcon, system: MonitorIcon };

export function offerLanguages(names: Texts['settings']['languages']): Choice<Choices['language']>[] {
  return CHOICES.language.map(function offer(value: Choices['language']) {
    return { value, name: names[value], language: value === AUTOMATIC ? undefined : value };
  });
}

export function offerThemes(names: Texts['settings']['themes']): Choice<Choices['theme']>[] {
  return CHOICES.theme.map(function offer(value: Choices['theme']) {
    return { value, name: names[value], icon: THEME_ICONS[value] };
  });
}
