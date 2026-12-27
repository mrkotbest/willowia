// What an operation answers when the request is at fault. Its message is meant for whoever asked, assistants included.
export class Refusal extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'Refusal';
  }
}
