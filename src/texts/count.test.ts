import { expect, test } from 'vitest';
import { countOf } from './count.ts';
import { card as english } from './en/card.ts';
import { card as russian } from './ru/card.ts';

test('a count takes the form of a Russian plural', function run(): void {
  const said: string[] = [1, 2, 5, 11, 21, 22, 25].map(function say(count: number): string {
    return countOf(count, russian.count, 'ru');
  });

  expect(said).toEqual(['1 карточка', '2 карточки', '5 карточек', '11 карточек', '21 карточка', '22 карточки', '25 карточек']);
});

test('a count takes the form of an English plural', function run(): void {
  expect(countOf(1, english.count, 'en')).toBe('1 card');
  expect(countOf(2, english.count, 'en')).toBe('2 cards');
});
