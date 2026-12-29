// The menu of the book in the showcase, and the button that adds a book.
export const CHOSEN_MENU: string = 'chosen-menu';
export const BOOK_ADDER: string = 'add-book';

// Where the focus goes when a book is deleted: to the one that lies in the showcase then, or to what adds one to an empty shelf.
export function findChosen(): HTMLElement | null {
  return document.getElementById(CHOSEN_MENU) ?? document.getElementById(BOOK_ADDER);
}
