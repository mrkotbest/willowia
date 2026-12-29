// A text would keep the parser busy for too long, so it is not read.
export class TooMuchWork extends Error {
  constructor() {
    super('The text takes too long to read');
    this.name = 'TooMuchWork';
  }
}
