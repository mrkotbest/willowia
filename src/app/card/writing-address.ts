'use client';

import { changeParameter, useParameter } from '../address-parameters.ts';
import { addressOfCard } from '../cards/card-address.ts';

const PARAMETER: string = 'edit';

const ON: string = '1';

// Whether the address asks for the card to be written, so that a page loaded again is as it was.
export function useWriting(): boolean {
  return useParameter(PARAMETER) === ON;
}

export function addressOfNew(book: string, card: string): string {
  return `${addressOfCard(book, card)}?${PARAMETER}=${ON}`;
}

// Takes the place of the address before it, so that Back leads to the page before the card.
export function setWriting(writing: boolean): void {
  changeParameter(PARAMETER, writing ? ON : undefined, 'replace');
}
