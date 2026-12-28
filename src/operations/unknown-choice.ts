import { Refusal } from './refusal.ts';

export class UnknownChoice extends Refusal {
  constructor(what: string, choices: readonly string[]) {
    super(`The ${what} has to be one of: ${choices.join(', ')}`);
    this.name = 'UnknownChoice';
  }
}
