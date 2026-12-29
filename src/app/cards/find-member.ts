// The button in the header of a section that adds a card.
export const CARD_ADDER: string = 'add-card';

// The link of a card on the page of its section, or the button that adds one where the card is not there.
export function findMember(id?: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`#content [data-place="${id}"] a`) ?? document.getElementById(CARD_ADDER);
}
