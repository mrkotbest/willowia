import { Refusal } from './refusal.ts';

// The same whether the text is on another card, does not exist, or is no identifier at all.
export class MissingText extends Refusal {
  constructor() {
    super('There is no such text on this card');
    this.name = 'MissingText';
  }
}
