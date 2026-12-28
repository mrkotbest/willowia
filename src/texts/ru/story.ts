import type { story as english } from '../en/story.ts';

export const story: typeof english = {
  event: 'Событие',
  cards: {
    anna: { name: 'Анна', summary: 'Архивариус' },
    mark: { name: 'Марк', summary: 'Смотритель маяка' },
    olga: { name: 'Ольга', summary: 'Сестра Марка' },
    letter: { name: 'Письмо', summary: 'Без подписи' },
  },
  events: { meeting: 'Знакомство', fire: 'Пожар', trial: 'Суд' },
  links: {
    friends: 'друзья',
    siblings: 'брат и сестра',
    suspects: 'подозревает',
    covers: 'выгораживает',
    hides: 'прячет',
    enemies: 'враги',
    silent: 'не разговаривают',
    forgiveness: 'просит прощения',
    evidence: 'улика',
  },
};
