export class UnusableName extends Error {
  constructor(longest: number) {
    super(`A name has to be one to ${longest} characters long, not only spaces, and without control characters`);
    this.name = 'UnusableName';
  }
}
