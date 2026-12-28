import type { settings as english } from '../en/settings.ts';
import { NAME as ENGLISH } from '../en/name.ts';
import { NAME as RUSSIAN } from './name.ts';

export const settings: typeof english = {
  heading: 'Настройки',
  general: 'Общие',
  panes: { look: 'Вид', profile: 'Профиль' },
  language: 'Язык',
  languages: { ru: RUSSIAN, en: ENGLISH, automatic: 'Как в браузере' },
  theme: 'Тема',
  themes: { light: 'Светлая', dark: 'Тёмная', system: 'Как в системе' },
  colour: 'Цвет',
  colours: { willow: 'Ива', dusk: 'Сумерки', berry: 'Ягода' },
  typeface: 'Шрифт текстов',
  typefaces: { golos: 'Golos', onest: 'Onest', source: 'Source Serif' },
  size: 'Размер текстов',
  sample: 'Лампа гаснет, если рядом с ней лгут.',
  signedIn: 'Вы вошли как',
  signOut: 'Выйти',
};
