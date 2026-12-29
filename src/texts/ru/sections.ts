import type { sections as english } from '../en/sections.ts';

export const sections: typeof english = {
  characters: 'Персонажи',
  plot: 'Сюжет',
  terms: 'Термины',
  notes: 'Заметки',
  headings: {
    characters: ['Внешность', 'Характер', 'Цель', 'Тайна'],
    others: ['Описание'],
  },
};
