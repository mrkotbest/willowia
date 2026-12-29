import type { site as english } from '../en/site.ts';

export const site: typeof english = {
  close: 'Закрыть',
  cancel: 'Отмена',
  name: 'Название',
  actions: 'Действия: {name}',
  account: 'Профиль и настройки',
  privacy: 'Конфиденциальность',
  source: 'Исходный код',
  notices: 'Уведомления',
  notSaved: 'Не сохранено',
  unsaved: 'Не сохранено. Всё, что вы написали, осталось на странице.',
  again: 'Попробовать ещё раз',
  undo: 'Отменить',
  hint: 'Что это?',
  clear: 'Очистить',
  signedOut: 'Вы вышли из аккаунта. Всё, что вы написали, осталось на странице.',
  signIn: 'Войти',
  tooLong: 'В названии может быть не больше {most} букв',
  notLoaded: 'Эта часть страницы не загрузилась',
  notLoadedLead: 'Обычно достаточно загрузить страницу заново.',
  reload: 'Загрузить страницу заново',
};
