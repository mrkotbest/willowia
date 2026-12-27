import { Refusal } from './refusal.ts';

// The same whether the book is another author's or does not exist, so that nobody learns which.
export class MissingBook extends Refusal {
  constructor() {
    super('There is no such book among the books of this author');
    this.name = 'MissingBook';
  }
}
