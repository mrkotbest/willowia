import { log } from '../../../log.ts';
import { createListeners } from '../../../parts/listeners.ts';
import { toDraft, withRemoved, withSameTexts } from './draft.ts';
import type { Draft, OpenCard } from './draft.ts';
import { toMessage } from './message.ts';
import type { Message } from './message.ts';
import { isEqual, isSame, isUnheard, listChanged, nameWords, readPart, textOf, toChange, trim, withPart } from './parts.ts';
import type { Value } from './parts.ts';
import { canBe } from './possible-words.ts';
import { postChange } from './post-change.ts';
import { Refused } from './refused.ts';
import { hasRoom, takeRoom } from './room.ts';
import { SignedOut } from './signed-out.ts';
import { StaleWords } from './stale-words.ts';
import { joinTraces, toTraces } from './traces.ts';
import type { Traces } from './traces.ts';

export type SavingState = 'untouched' | 'saving' | 'saved' | 'failed';

export interface Shown {
  draft: Draft;
  state: SavingState;
}

// What a keeper tells of itself: something is different here, the server has taken something,
// or it has taken something and holds more than the page was given.
export type News = 'changed' | 'written' | 'behind';

// What the author has put into a part, and at which of her edits.
interface Own {
  value: Value;
  edit: number;
  // Whether it only says again what another computer has written, in place of words she has taken back.
  followed?: boolean;
}

interface Sent {
  // Everything of hers the server had not confirmed by then, so that an answer to this message settles all before it.
  parts: ReadonlyMap<string, Own>;
  // Its place among all messages.
  place: number;
  // Whether the browser finishes sending it after the page is gone.
  lasting: boolean;
  at: number;
}

// What the messages that got no answer may have left on the server.
interface Lost {
  // The place of the last of them.
  place: number;
  traces: Traces;
}

interface Prepared {
  parts: ReadonlyMap<string, Own>;
  message: Message;
}

// How long after the last letter the words are saved, and how long at most after the first, in milliseconds.
const PAUSE: number = 500;
const LONGEST_WAIT: number = 2000;

// A message that is on its way for longer than this may never arrive.
const SLOW: number = 5000;

const NONE: Traces = new Map();

// Holds what the author writes on one card until the server has it, whatever page she is on by then.
export class CardKeeper {
  private readonly book: string;

  private readonly report: (news: News) => void;

  private readonly listeners = createListeners();

  // The card as the server is known to have it.
  private known: Draft;

  // What the author has written and the server has not confirmed. Everywhere else the page shows what is known.
  private readonly own = new Map<string, Own>();

  private shown: Shown;

  private sending: Sent[] = [];

  private lost: Lost | undefined;

  // How many times the author has changed something, and how many messages were sent.
  private edits: number = 0;

  private messages: number = 0;

  private timer: ReturnType<typeof setTimeout> | undefined;

  // When the first change was made that has not been sent yet.
  private since: number | undefined;

  private open: boolean = false;

  // Whether anything was changed since the card was opened.
  private touched: boolean = false;

  // Whether the server has taken anything from here.
  private written: boolean = false;

  private failed: boolean = false;

  private signedOut: boolean = false;

  // Whether another try was asked for while one was on its way.
  private again: boolean = false;

  // Whether the server has refused a difference, so that the words have to be sent whole.
  private whole: boolean = false;

  // Whether the server holds something of the card that was never read.
  private behind: boolean = false;

  constructor(book: string, card: OpenCard, report: (news: News) => void) {
    this.book = book;
    this.report = report;
    this.known = toDraft(card);
    this.shown = { draft: this.known, state: 'untouched' };
  }

  hasFailed(): boolean {
    return this.failed;
  }

  isSignedOut(): boolean {
    return this.signedOut;
  }

  // Whether nobody needs it any more. One that has written something is kept, because the browser's Back
  // may lead to a page that was read before that, and only from here is it known to be out of date.
  isDone(): boolean {
    return !this.open && !this.written && this.isSaved();
  }

  // Whether the server has everything the page shows.
  isSaved(): boolean {
    return this.sending.length === 0 && this.listUnsaved().size === 0;
  }

  // Whether something could be lost if the page were closed now, although it was sent.
  isAtRisk(): boolean {
    const late: number = Date.now() - SLOW;

    return this.failed || this.sending.some(function isLosing({ lasting, at }): boolean {
      return !lasting || at < late;
    });
  }

  // How much would have to be sent if the page were closed now, in bytes.
  measureWaiting(): number {
    return this.prepare()?.message.size ?? 0;
  }

  read(): Shown {
    return this.shown;
  }

  subscribe(listener: () => void): () => void {
    return this.listeners.listen(listener);
  }

  enter(): void {
    this.open = true;
    this.update('changed');
  }

  leave(): void {
    this.open = false;
    this.touched = false;
    this.send();
    this.update('changed');
  }

  // A state that was read before the last change was written would bring the old words back.
  accept(card: OpenCard): void {
    if (card.revision < this.known.revision)
      return;

    const before = this.known;
    const traces = this.listTraces();

    this.known = withRemoved(before, card);

    for (const [part, { value, edit, followed = false }] of this.own) {
      const last = readPart(before, part);
      const now = readPart(this.known, part);

      // Where she has only taken her words back the page goes on with what another computer writes, unless what is there now are her own words.
      if ((followed || isSame(value, last)) && !isSame(last, now) && !canBe(traces.get(part), textOf(now)))
        this.own.set(part, { value: now, edit, followed: true });
    }

    this.behind = false;
    this.update('changed');
  }

  change(edit: (draft: Draft) => Draft): void {
    const { draft } = this.shown;
    const now = edit(draft);

    this.edits += 1;

    for (const part of listChanged(draft, now)) {
      this.own.set(part, { value: readPart(now, part), edit: this.edits });
    }

    this.touched = true;
    this.schedule();
    this.update('changed');
  }

  // An attempt that is on its way may have been made before the connection was back or the author signed in.
  saveAgain(): void {
    this.again = this.sending.length > 0;

    if (this.failed)
      this.send();
  }

  // One message follows another, except when the page may be gone before the first is answered.
  send(atOnce: boolean = false): void {
    if (this.sending.length > 0 && !atOnce)
      return;

    clearTimeout(this.timer);
    this.since = undefined;

    const prepared = this.prepare();

    if (prepared === undefined)
      return;

    const { parts, message } = prepared;

    this.messages += 1;

    const sent: Sent = { parts, place: this.messages, lasting: hasRoom(message.size), at: Date.now() };

    this.sending = [...this.sending, sent];
    this.update('changed');
    void this.deliver(sent, message);
  }

  private async deliver(sent: Sent, { content, size }: Message): Promise<void> {
    const giveBack = sent.lasting ? takeRoom(size) : undefined;
    let revision: number;

    try {
      revision = await postChange(this.book, this.known.id, content, sent.lasting);
    } catch (error) {
      giveBack?.();

      if (error instanceof StaleWords)
        log.info('A text has other words by now');
      else
        log.error('A card was not saved', error);

      // One that a later message has settled has no say any more.
      if (this.sending.includes(sent))
        this.fail(sent, error);

      return;
    }

    giveBack?.();

    if (this.sending.includes(sent))
      this.settle(sent, revision);
    else if (revision > this.known.revision)
      this.repeat(sent, revision);
  }

  private settle({ parts, place }: Sent, revision: number): void {
    const { known } = this;
    const doubted: boolean = this.lost !== undefined && this.lost.place < place;

    this.sending = this.sending.filter(function isLater(one): boolean {
      return one.place > place;
    });

    if (doubted)
      this.lost = undefined;

    // Something else was written in between or, after a lost message, may have been. A text that is back may have other words.
    if (revision >= known.revision)
      this.behind ||= revision > known.revision + 1 || doubted || bringsBack(parts);

    for (const [part, { value, edit }] of parts) {
      // The card may have been read after this change, and what had been written over it by then stays.
      if (revision >= known.revision || isUnheard(known, part))
        this.known = withPart(this.known, part, trim(value));

      if (this.own.get(part)?.edit === edit && !isSame(value, readPart(this.known, part)))
        this.own.delete(part);
    }

    this.known = { ...this.known, revision: Math.max(revision, known.revision) };
    this.written = true;
    this.failed = false;
    this.signedOut = false;
    this.again &&= this.sending.length > 0;
    this.whole = false;
    this.schedule();
    this.update(this.behind ? 'behind' : 'written');
  }

  // The message has reached the server after a later one, so its words stand there now and what the page shows is sent once more.
  private repeat({ parts }: Sent, revision: number): void {
    const { draft } = this.shown;

    this.edits += 1;

    for (const [part, { value }] of parts) {
      this.known = withPart(this.known, part, trim(value));

      if (!this.own.has(part))
        this.own.set(part, { value: readPart(draft, part), edit: this.edits });
    }

    this.known = { ...this.known, revision };
    this.behind = true;
    this.schedule();
    this.update('behind');
  }

  private fail(sent: Sent, error: unknown): void {
    this.sending = this.sending.filter(function isOther(one): boolean {
      return one !== sent;
    });

    if (error instanceof StaleWords) {
      this.correct(sent, error.texts);
      this.send();
    } else {
      if (!(error instanceof Refused))
        this.lost = { place: Math.max(sent.place, this.lost?.place ?? 0), traces: joinTraces([this.lost?.traces ?? NONE, toTraces(sent.parts)]) };

      this.failed = true;
      this.signedOut = error instanceof SignedOut;

      if (this.again && this.sending.length === 0) {
        this.again = false;
        this.send();
      }
    }

    this.update(this.behind ? 'behind' : 'changed');
  }

  // Another computer has written in these texts. Where the author has only taken words back its own stay, over the others hers go whole.
  private correct({ parts }: Sent, texts: string[]): void {
    for (const part of texts.map(nameWords)) {
      const own = this.own.get(part);

      if (own === undefined)
        continue;

      if (!this.isTakenBack(part, own)) {
        this.whole = true;
      } else if (own.edit === parts.get(part)?.edit) {
        this.own.delete(part);
        this.behind = true;
      }
    }
  }

  private schedule(): void {
    const now: number = Date.now();

    this.since ??= now;
    clearTimeout(this.timer);
    this.timer = setTimeout(this.send.bind(this, false), Math.max(0, Math.min(PAUSE, this.since + LONGEST_WAIT - now)));
  }

  // All that is not saved, unless the last message on its way brings it already.
  private prepare(): Prepared | undefined {
    const parts = this.listUnsaved();
    const latest = this.sending.at(-1);
    const fresh: boolean = [...parts].some(function isFresh([part, { edit }]): boolean {
      return latest?.parts.get(part)?.edit !== edit;
    });

    if (!fresh)
      return undefined;

    const values = new Map<string, Value>();
    const careful: string[] = [];

    for (const [part, own] of parts) {
      values.set(part, own.value);

      // Words that are brought once more must not go over what another computer has written since.
      if (this.isTakenBack(part, own) || this.isOnItsWay(part, own))
        careful.push(part);
    }

    return { parts, message: toMessage(toChange(values), careful, this.known, this.listTraces(), this.whole) };
  }

  private listUnsaved(): ReadonlyMap<string, Own> {
    const unsaved = new Map<string, Own>();

    for (const [part, own] of this.own) {
      if (!isSame(own.value, readPart(this.known, part)) || this.isUnanswered(part))
        unsaved.set(part, own);
    }

    return unsaved;
  }

  private isTakenBack(part: string, { value, followed = false }: Own): boolean {
    return followed || isSame(value, readPart(this.known, part));
  }

  private isOnItsWay(part: string, { edit }: Own): boolean {
    return this.sending.some(function brings({ parts }): boolean {
      return parts.get(part)?.edit === edit;
    });
  }

  // Whether the server may have got something else of this part than is known.
  private isUnanswered(part: string): boolean {
    return (this.lost?.traces.has(part) ?? false) || this.sending.some(function names({ parts }): boolean {
      return parts.has(part);
    });
  }

  private listTraces(): Traces {
    return joinTraces([this.lost?.traces ?? NONE, ...this.sending.map(function read({ parts }): Traces {
      return toTraces(parts);
    })]);
  }

  private tellState(): SavingState {
    if (this.failed)
      return 'failed';

    if (!this.isSaved())
      return 'saving';

    return this.touched ? 'saved' : 'untouched';
  }

  private update(news: News): void {
    let draft = this.known;

    for (const [part, { value }] of this.own) {
      if (isEqual(value, readPart(this.known, part)) && !this.isUnanswered(part))
        this.own.delete(part);
      else
        draft = withPart(draft, part, value);
    }

    // Something that was taken back is no longer unsaved.
    if (this.isSaved()) {
      this.failed = false;
      this.signedOut = false;
    }

    this.shown = { draft: withSameTexts(this.shown.draft, draft), state: this.tellState() };
    this.listeners.tell();
    this.report(news);
  }
}

function bringsBack(parts: ReadonlyMap<string, Own>): boolean {
  return [...parts.values()].some(function isBack({ value }): boolean {
    return value === false;
  });
}
