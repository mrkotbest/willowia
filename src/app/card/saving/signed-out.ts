import { Refused } from './refused.ts';

// Nothing can be saved until the author signs in again.
export class SignedOut extends Refused {
  constructor() {
    super('The author is signed out');
    this.name = 'SignedOut';
  }
}
