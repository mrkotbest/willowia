import type { trash as english } from '../en/trash.ts';

export const trash: typeof english = {
  trash: 'Корзина',
  lead: 'Всё хранится здесь 30 дней',
  empty: 'В корзине пусто',
  delete: 'Удалить',
  deleteSection: 'Удалить раздел',
  plotStays: 'Связи меняются по событиям этого раздела, поэтому удалить его нельзя.',
  deleteBook: 'Удалить книгу',
  deleted: '«{name}» в корзине',
  takeBack: 'Вернуть',
  isBack: '«{name}» снова на месте',
  isBackWith: '«{name}» снова на месте вместе с разделом «{section}»',
  book: 'Книга',
  section: 'Раздел, {cards}',
  left: { one: 'ещё {count} день', few: 'ещё {count} дня', many: 'ещё {count} дней', other: 'ещё {count} дня' },
  tomorrow: 'исчезнет завтра',
};
