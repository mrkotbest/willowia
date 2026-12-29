import { Refusal } from './refusal.ts';

// The same whether the card is in another book, does not exist, or is no identifier at all.
export class MissingCard extends Refusal {
  constructor() {
    super('There is no such card in this book');
    this.name = 'MissingCard';
  }
}
