import { Refusal } from './refusal.ts';

// The same whether the section is in another book, does not exist, or is no identifier at all.
export class MissingSection extends Refusal {
  constructor() {
    super('There is no such section in this book');
    this.name = 'MissingSection';
  }
}
