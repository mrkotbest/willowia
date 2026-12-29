import { Refusal } from './refusal.ts';

// Words were put in place of others that are not the ones the text holds, and would land in a wrong place.
export class StaleText extends Refusal {
  // The identifiers of all the texts that hold others.
  readonly texts: string[];

  constructor(texts: string[]) {
    super('These words were made for other words than those the text holds now. Read the card again and send the whole text');
    this.name = 'StaleText';
    this.texts = texts;
  }
}
