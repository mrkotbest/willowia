export class UnusableName extends Error {
  constructor(longest: number) {
    super(`A name has to be one to ${longest} characters long, and not only spaces`);
    this.name = 'UnusableName';
  }
}
