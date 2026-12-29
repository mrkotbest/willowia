import { expect, test } from 'vitest';
import type { ListedCard } from '../../books/card.ts';
import { findCards } from './find-cards.ts';

const CARDS: ListedCard[] = [
  { id: 'a', name: 'Алёна', summary: 'Сестра Артёма' },
  { id: 'b', name: 'Артём', summary: 'Лодочник с реки' },
  { id: 'c', name: 'Olga Berg', summary: 'Keeper of the Lighthouse' },
  { id: 'd', name: 'Федор', summary: 'Сосед с мельницы' },
];

function idsFound(query: string): string[] {
  return findCards(CARDS, query).map(function pick({ id }): string {
    return id;
  });
}

test('ё is found by е and the other way', function run(): void {
  expect(idsFound('алена')).toEqual(['a']);
  expect(idsFound('артем')).toEqual(['a', 'b']);
  expect(idsFound('Алёна')).toEqual(['a']);
  expect(idsFound('фёдор')).toEqual(['d']);
});

test('every typed word is needed, in any order', function run(): void {
  expect(idsFound('сестра алена')).toEqual(['a']);
  expect(idsFound('lighthouse olga')).toEqual(['c']);
  expect(idsFound('артем сестра лодочник')).toEqual([]);
});

test('the case of a letter does not matter', function run(): void {
  expect(idsFound('OLGA')).toEqual(['c']);
  expect(idsFound('лодочник С РЕКИ')).toEqual(['b']);
});

test('an empty query finds every card', function run(): void {
  expect(idsFound('   ')).toEqual(['a', 'b', 'c', 'd']);
});
