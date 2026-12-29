// The server has answered that it does not take a change, so nothing of it was written.
export class Refused extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'Refused';
  }
}
