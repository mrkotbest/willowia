// The words a difference was made for are not those the server has.
export class StaleWords extends Error {
  // The texts that have others.
  readonly texts: string[];

  constructor(texts: string[]) {
    super('The text has other words by now');
    this.name = 'StaleWords';
    this.texts = texts;
  }
}
