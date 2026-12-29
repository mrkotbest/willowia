import type { OpenCard, OpenText } from '../src/app/card/saving/draft.ts';
import type { CardChange } from '../src/books/card.ts';
import { fingerprint, splice } from '../src/books/text.ts';

interface Stored extends OpenText {
  removed: boolean;
}

// Takes changes of one card by the rules of the operation that writes them into the database.
export class CardServer {
  private name: string = 'a';

  private summary: string = 'a';

  private revision: number = 1;

  private texts: Stored[];

  constructor(ids: string[], body: string) {
    this.texts = ids.map(function make(id: string): Stored {
      return { id, name: 'a', body, written: null, removed: false };
    });
  }

  // The card as a page gets it, which hears nothing of the texts that were removed.
  read(): OpenCard {
    const texts = this.texts.filter(function isThere({ removed }): boolean {
      return !removed;
    }).map(function show({ id, name, body, written }): OpenText {
      return { id, name, body, written };
    });

    return { id: 'card', section: 'section', name: this.name, summary: this.summary, revision: this.revision, texts };
  }

  // What stands in every part of the card, the removed texts too.
  list(): Map<string, string> {
    return new Map([
      ['name', this.name],
      ['summary', this.summary],
      ...this.texts.flatMap(function list({ id, name, body, removed }): [string, string][] {
        return [[`${id} name`, name], [`${id} body`, body], [`${id} removed`, String(removed)]];
      }),
    ]);
  }

  take(change: CardChange): Response {
    const stale: string[] = [];
    const texts = this.texts.map(function put(text): Stored {
      const { body = text.body, name = text.name, removed = text.removed } = change.texts?.find(function isIt({ id }): boolean {
        return id === text.id;
      }) ?? {};

      if (typeof body === 'string')
        return { ...text, name, body, removed };

      if (body.over.includes(fingerprint(text.body)))
        return { ...text, name, body: splice(text.body, body), removed };

      stale.push(text.id);

      return text;
    });

    if (stale.length > 0)
      return Response.json({ error: 'Stale', texts: stale }, { status: 409 });

    const { name = this.name, summary = this.summary } = change;

    if (JSON.stringify([name, summary, texts]) !== JSON.stringify([this.name, this.summary, this.texts])) {
      this.name = name;
      this.summary = summary;
      this.texts = texts;
      this.revision += 1;
    }

    return Response.json({ revision: this.revision });
  }
}
