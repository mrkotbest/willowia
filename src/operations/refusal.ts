// What an operation answers when the request is at fault. The message is for whoever asked, an assistant reads it as it is.
export class Refusal extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'Refusal';
  }
}
