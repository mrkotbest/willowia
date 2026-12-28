import type { settings as english } from '../en/settings.ts';
import { NAME as ENGLISH } from '../en/name.ts';
import { NAME as RUSSIAN } from './name.ts';

export const settings: typeof english = {
  heading: 'Настройки',
  general: 'Общие',
  ofBook: 'Книга',
  panes: { look: 'Вид', profile: 'Профиль', book: 'Название и обложка', sections: 'Все разделы' },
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
  notSignedOut: 'Выйти не получилось',
  bookName: 'Название книги',
  cover: 'Обложка',
  order: 'Порядок разделов',
  icon: 'Значок',
  icons: { people: 'Люди', route: 'Путь', dictionary: 'Словарь', notes: 'Заметки', places: 'Места', things: 'Вещи', shapes: 'Фигуры' },
  cards: 'Карточки показывать',
  looks: { portraits: 'Портретами', slips: 'Записками' },
};
