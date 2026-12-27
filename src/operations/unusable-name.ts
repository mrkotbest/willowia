import { Refusal } from './refusal.ts';

export class UnusableName extends Refusal {
  constructor(longest: number) {
    super(`A name has to be one to ${longest} characters long, and not only spaces`);
    this.name = 'UnusableName';
  }
}
