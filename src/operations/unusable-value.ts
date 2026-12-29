import { Refusal } from './refusal.ts';

// A value of a change that cannot be kept, said in words of its own.
export class UnusableValue extends Refusal {
  constructor(message: string) {
    super(message);
    this.name = 'UnusableValue';
  }
}
