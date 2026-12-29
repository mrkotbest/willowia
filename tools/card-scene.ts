import { CardKeeper } from '../src/app/card/saving/card-keeper.ts';
import type { Draft, DraftText, OpenCard } from '../src/app/card/saving/draft.ts';
import type { CardChange } from '../src/books/card.ts';
import { toLine } from '../src/books/names.ts';
import { CardServer } from './card-server.ts';

// A message between the page and the server.
interface Post {
  change: CardChange;
  resolve: (response: Response) => void;
  reject: (error: Error) => void;
  // Nothing while the message has not arrived.
  answer?: Response;
  // The revision the server had then.
  revision?: number;
}

const TEXTS: string[] = ['look', 'goal'];

const PARTS: string[] = ['name', 'summary', ...TEXTS.flatMap(function list(id: string): string[] {
  return [`${id} name`, `${id} body`, `${id} body`, `${id} body`, `${id} removed`];
})];

// So few that the same words come again often. A space at the end of a name is not saved.
const LETTERS: string[] = ['a', 'b', ' '];

const REFUSALS: number[] = [401, 422, 503];

// A step takes up to so many milliseconds, around the pause after which a card is saved, and seldom longer than a message is waited for.
const LONGEST_STEP: number = 900;
const LONG_REST: number = 21_000;

const DEEDS: (keyof CardScene)[] = ['write', 'write', 'write', 'goBack', 'goBack', 'arrive', 'serve', 'serve', 'lose', 'refuse', 'saveAgain', 'hide', 'askForPage', 'bringPage', 'comeAgain'];

// An author at her card, a connection that loses messages and answers, and, if there is one, another computer.
// What happens is drawn by lot, and the same for the same seed.
export class CardScene {
  // What the author left in every part, and all that the other computer ever wrote there.
  readonly meant: Map<string, string>;

  readonly others = new Map<string, string[]>();

  private readonly server: CardServer;

  private readonly keeper: CardKeeper;

  private readonly shared: boolean;

  private lot: number;

  private posts: Post[] = [];

  // Pages that were read and have not come yet, and the one the author would come back to.
  private pages: OpenCard[] = [];

  private page: OpenCard;

  // What the parts said before, so that she can go back to it.
  private readonly past = new Map<string, string[]>();

  // The latest state of the card the page has heard of, and whether it knows that there is more.
  private heard: number = 1;

  private behind: boolean = false;

  constructor(seed: number, shared: boolean, beginning: string) {
    this.lot = seed;
    this.shared = shared;
    this.server = new CardServer(TEXTS, `${beginning}a`);
    this.page = this.server.read();
    this.meant = this.server.list();
    this.keeper = new CardKeeper('book', this.page, this.note.bind(this));
    this.keeper.enter();

    for (const [part, words] of this.meant) {
      this.past.set(part, [words]);
      this.others.set(part, []);
    }
  }

  // Stands in the place of the function of the browser.
  post(_address: string, { body, signal }: RequestInit): Promise<Response> {
    const { promise, resolve, reject } = Promise.withResolvers<Response>();

    signal?.addEventListener('abort', function stop(): void {
      reject(signal.reason as Error);
    });
    this.posts.push({ change: JSON.parse(body as string) as CardChange, resolve, reject });

    return promise;
  }

  // Lets something happen, and gives how long it takes.
  step(): number {
    if (this.shared && this.next(10) === 0)
      this.writeElsewhere();
    else
      (this[DEEDS[this.next(DEEDS.length)] as 'write'])();

    return this.next(40) === 0 ? LONG_REST : this.next(LONGEST_STEP);
  }

  // The oldest message arrives and is answered, or one that has arrived already.
  serve(): void {
    const { answer, resolve, revision = 0 } = this.posts[this.next(2)] ?? this.posts[0] ?? {};

    if (answer === undefined || resolve === undefined)
      return this.arrive();

    if (answer.ok)
      this.heard = Math.max(this.heard, revision);

    this.posts = this.posts.filter(function isLeft(post): boolean {
      return post.answer !== answer;
    });
    resolve(answer);
  }

  look(): void {
    this.show(this.server.read());
  }

  saveAgain(): void {
    this.keeper.saveAgain();
  }

  isAtRest(): boolean {
    return this.keeper.isSaved() && !this.keeper.hasFailed() && !this.behind && this.posts.length === 0;
  }

  readServer(): Map<string, string> {
    return this.server.list();
  }

  // What stands on the page: of a removed text only that it is removed.
  readPage(): Map<string, string> {
    return withoutRemoved(this.listDraft());
  }

  write(): void {
    const part: string = this.drawPart();
    const before: string = this.meant.get(part) ?? '';

    if (part.endsWith(' removed'))
      this.put(part, String(before !== 'true'));
    else
      this.put(part, before + this.draw(LETTERS));
  }

  goBack(): void {
    const part: string = this.drawPart();

    this.put(part, this.draw(this.past.get(part) ?? []));
  }

  // Messages arrive in the order they were sent in.
  arrive(): void {
    const waiting = this.posts.find(function isWaiting({ answer }): boolean {
      return answer === undefined;
    });

    if (waiting) {
      waiting.answer = this.server.take(waiting.change);
      waiting.revision = this.server.read().revision;
    }
  }

  // Before it has arrived the message itself is lost, and after that the answer to it.
  lose(): void {
    this.posts.splice(this.next(this.posts.length + 1), 1)[0]?.reject(new TypeError('Failed to fetch'));
  }

  // The first message that has not arrived is turned away. After a failure of the server nobody knows whether it was written.
  refuse(): void {
    const place: number = this.posts.findIndex(function isWaiting({ answer }): boolean {
      return answer === undefined;
    });
    const [post] = place < 0 ? [] : this.posts.splice(place, 1);
    const status: number = REFUSALS[this.next(REFUSALS.length)] ?? 0;

    if (post && status === 503 && this.next(2) === 0)
      this.server.take(post.change);

    post?.resolve(Response.json({ error: 'No' }, { status }));
  }

  hide(): void {
    this.keeper.send(true);
  }

  askForPage(): void {
    this.pages.push(this.server.read());
  }

  // Pages may come in another order than they were asked for.
  bringPage(): void {
    const [page] = this.pages.splice(this.next(this.pages.length + 1), 1);

    if (page)
      this.show(page);
  }

  // She leaves the card and comes back to it, perhaps to a page that was read long before.
  comeAgain(): void {
    this.keeper.leave();
    this.keeper.enter();
    this.show(this.next(2) === 0 ? this.page : this.server.read());
  }

  // A page that is older than what is known is thrown away.
  private show(page: OpenCard): void {
    if (page.revision >= this.heard) {
      this.heard = page.revision;
      this.behind = false;
    }

    this.keeper.accept(page);
  }

  private writeElsewhere(): void {
    const part: string = this.draw(PARTS);
    const words: string = part.endsWith(' removed') ? String(this.next(2) === 0) : `z${this.next(9)}`;

    this.others.get(part)?.push(words);
    this.server.take(toChange(part, words));
  }

  // In a removed text nothing can be written.
  private drawPart(): string {
    const part: string = this.draw(PARTS);
    const [id = '', field] = part.split(' ');

    return field === undefined || this.listDraft().get(`${id} removed`) !== 'true' ? part : `${id} removed`;
  }

  private put(part: string, words: string): void {
    this.meant.set(part, isLine(part) ? toLine(words) : words);
    this.past.get(part)?.push(words);
    this.keeper.change(function edit(draft: Draft): Draft {
      const { texts = [], ...card } = toChange(part, words);

      return {
        ...draft,
        ...card,
        texts: draft.texts.map(function patch(text): DraftText {
          return text.id === texts[0]?.id ? { ...text, ...texts[0] } as DraftText : text;
        }),
      };
    });

    // A name keeps the space at its end while she writes.
    this.meant.set(part, isLine(part) ? toLine(words) : words);
  }

  private listDraft(): Map<string, string> {
    const { name, summary, texts } = this.keeper.read().draft;

    return new Map([
      ['name', toLine(name)],
      ['summary', toLine(summary)],
      ...texts.flatMap(function list({ id, name: heading, body, removed }): [string, string][] {
        return [[`${id} name`, toLine(heading)], [`${id} body`, body], [`${id} removed`, String(removed)]];
      }),
    ]);
  }

  private note(news: string): void {
    this.behind ||= news === 'behind';
  }

  private draw(from: string[]): string {
    return from[this.next(from.length)] ?? '';
  }

  private next(below: number): number {
    this.lot = (Math.imul(this.lot ^ (this.lot >>> 15), 2246822519) + 0x6d2b79f5) | 0;

    return ((this.lot ^ (this.lot >>> 13)) >>> 0) % below;
  }
}

export function withoutRemoved(parts: Map<string, string>): Map<string, string> {
  return new Map([...parts].filter(function isThere([part]): boolean {
    const [id = '', field] = part.split(' ');

    return field === undefined || field === 'removed' || parts.get(`${id} removed`) !== 'true';
  }));
}

function isLine(part: string): boolean {
  return !part.endsWith(' body') && !part.endsWith(' removed');
}

function toChange(part: string, words: string): CardChange {
  const [id = '', field] = part.split(' ');

  return field === undefined ? { [id]: words } : { texts: [{ id, [field]: field === 'removed' ? words === 'true' : words }] };
}
