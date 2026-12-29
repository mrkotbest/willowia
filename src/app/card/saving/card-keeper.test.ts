import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CardChange } from '../../../books/card.ts';
import { fingerprint, splice } from '../../../books/text.ts';
import type { Splice } from '../../../books/text.ts';
import { CardKeeper } from './card-keeper.ts';
import type { News } from './card-keeper.ts';
import type { Draft, OpenCard, OpenText, TextEdit } from './draft.ts';
import { hasRoom } from './room.ts';

// A message as the server gets it, and the ways it can end.
interface Post {
  change: CardChange;
  lasting: boolean;
  answer(this: void, revision: number): Promise<void>;
  // The texts are those whose words are others than the message was made for.
  refuse(this: void, status: number, texts?: string[]): Promise<void>;
  lose(this: void): Promise<void>;
}

const BOOK: string = '019b0000-0000-7000-8000-000000000001';

// 30 KB and more, so that it is not sent whole.
const LONG: string = 'Ветер стих. '.repeat(4000);

let posts: Post[] = [];

beforeEach(function () {
  vi.useFakeTimers();
  vi.spyOn(console, 'error').mockImplementation(function hush(): void {});
  vi.spyOn(console, 'info').mockImplementation(function hush(): void {});
  posts = [];

  vi.stubGlobal('fetch', function post(_address: string, { body, keepalive, signal }: RequestInit): Promise<Response> {
    const { promise, resolve, reject } = Promise.withResolvers<Response>();

    signal?.addEventListener('abort', function stop(): void {
      reject(signal.reason as Error);
    });

    posts.push({
      change: JSON.parse(body as string) as CardChange,
      lasting: keepalive === true,
      answer: function answer(revision: number): Promise<void> {
        resolve(Response.json({ revision }));

        return settle();
      },
      refuse: function refuse(status: number, texts?: string[]): Promise<void> {
        resolve(Response.json({ error: 'No', texts }, { status }));

        return settle();
      },
      lose: function lose(): Promise<void> {
        reject(new TypeError('Failed to fetch'));

        return settle();
      },
    });

    return promise;
  });
});

afterEach(async function () {
  // What is still on its way would take up room in the next test.
  for (const { lose } of posts) {
    await lose();
  }

  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function settle(): Promise<void> {
  await vi.advanceTimersByTimeAsync(0);
}

function wait(time: number): Promise<unknown> {
  return vi.advanceTimersByTimeAsync(time);
}

function makeText(id: string, body: string = ''): OpenText {
  return { id, name: id, body, written: null };
}

function makeCard(revision: number, texts: OpenText[] = [makeText('look'), makeText('goal')], id: string = 'card'): OpenCard {
  return { id, section: 'section', name: 'Anna', summary: '', revision, texts };
}

function open(card: OpenCard = makeCard(1), report: (news: News) => void = function ignore(): void {}): CardKeeper {
  const keeper = new CardKeeper(BOOK, card, report);

  keeper.enter();

  return keeper;
}

function edit(keeper: CardKeeper, id: string, part: TextEdit): void {
  keeper.change(function put(draft: Draft): Draft {
    const texts = draft.texts.map(function patch(text) {
      return text.id === id ? { ...text, ...part } : text;
    });

    return { ...draft, texts };
  });
}

function rename(keeper: CardKeeper, name: string): void {
  keeper.change(function put(draft: Draft): Draft {
    return { ...draft, name };
  });
}

// The texts that stand on the page, with their words.
function read(keeper: CardKeeper): Record<string, string> {
  const shown = keeper.read().draft.texts.filter(function isShown({ removed }): boolean {
    return !removed;
  });

  return Object.fromEntries(shown.map(function tell({ id, body }): [string, string] {
    return [id, body];
  }));
}

function sent(place: number): CardChange | undefined {
  return posts[place]?.change;
}

describe('a card that is written', function () {
  it('is sent half a second after the last letter', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'G' });
    await wait(400);
    edit(keeper, 'look', { body: 'Gr' });
    await wait(499);
    expect(posts).toHaveLength(0);

    await wait(1);
    expect(posts).toHaveLength(1);
    expect(sent(0)).toEqual({ texts: [{ id: 'look', body: 'Gr' }] });
  });

  it('is sent two seconds after the first letter at the latest, however long the typing goes on', async function () {
    const keeper = open();

    for (let letters: number = 1; letters <= 7; letters += 1) {
      edit(keeper, 'look', { body: 'a'.repeat(letters) });
      await wait(letters === 7 ? 199 : 300);
    }

    expect(posts).toHaveLength(0);
    await wait(1);
    expect(posts).toHaveLength(1);
  });

  it('sends nothing for a part that is what it was again', async function () {
    const keeper = open();

    rename(keeper, 'Anna B');
    rename(keeper, 'Anna ');
    await wait(5000);

    expect(posts).toHaveLength(0);
    expect(keeper.read().draft.name).toBe('Anna ');
  });

  it('sends what came meanwhile once the message on its way is answered', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    edit(keeper, 'look', { body: 'Grey eyes' });
    await wait(3000);
    expect(posts).toHaveLength(1);

    await posts[0]?.answer(2);
    await wait(0);
    expect(sent(1)).toEqual({ texts: [{ id: 'look', body: 'Grey eyes' }] });

    await posts[1]?.answer(3);
    expect(keeper.read().state).toBe('saved');
  });

  // The first message may be lost, and then the second is all that arrives.
  it('sends all that is not confirmed without waiting when the page may be gone', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    edit(keeper, 'goal', { body: 'To sail' });
    keeper.send(true);

    const [look, goal] = sent(1)?.texts ?? [];

    expect(goal).toEqual({ id: 'goal', body: 'To sail' });

    for (const before of ['', 'Grey']) {
      expect(splice(before, look?.body as Splice)).toBe('Grey');
    }

    // Everything is on its way now.
    keeper.send(true);
    expect(posts).toHaveLength(2);
  });

  it('comes to rest when the later of two messages is answered first', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    edit(keeper, 'goal', { body: 'To sail' });
    keeper.send(true);
    await posts[1]?.answer(3);
    expect(keeper.read().state).toBe('saved');
    await posts[0]?.answer(2);
    expect(keeper.read().state).toBe('saved');

    await wait(60_000);
    expect(posts).toHaveLength(2);
  });
});

describe('what is taken back while two messages are on their way', function () {
  it('is taken back on the server too, although the later one is answered first', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    edit(keeper, 'goal', { body: 'To sail' });
    keeper.send(true);
    edit(keeper, 'look', { body: '' });
    await posts[1]?.answer(3);
    await posts[0]?.answer(2);
    await wait(500);

    expect(sent(2)).toEqual({ texts: [{ id: 'look', body: '' }] });
  });

  it('stays as the author left it when the earlier message arrives after the later one', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    edit(keeper, 'look', { body: 'Grey eyes' });
    keeper.send(true);
    await posts[1]?.answer(2);
    expect(keeper.read().state).toBe('saved');

    // The server has written the first one over the second.
    await posts[0]?.answer(3);
    expect(read(keeper)).toEqual({ look: 'Grey eyes', goal: '' });
    await wait(500);
    expect(sent(2)).toEqual({ texts: [{ id: 'look', body: 'Grey eyes' }] });
  });
});

// Sequences in which words were lost once.
describe('words of the author', function () {
  it('come back with a text that was removed right after them, although the page was read before their answer came', async function () {
    const keeper = open(makeCard(1, [makeText('look', 'Grey'), makeText('goal')]));

    edit(keeper, 'look', { body: 'Grey eyes' });
    edit(keeper, 'look', { removed: true });
    await wait(500);
    keeper.accept(makeCard(3, [makeText('goal', 'To sail')]));
    await posts[0]?.answer(2);
    edit(keeper, 'look', { removed: false });

    expect(read(keeper)).toEqual({ look: 'Grey eyes', goal: 'To sail' });
  });

  it('are taken back also when the page of the beginning has come once more', async function () {
    const keeper = open(makeCard(1, [makeText('look', 'Old')]));

    edit(keeper, 'look', { body: 'One' });
    await wait(500);
    edit(keeper, 'look', { body: 'Two' });
    keeper.send(true);
    await posts[0]?.lose();
    keeper.accept(makeCard(1, [makeText('look', 'Old')]));
    await posts[1]?.lose();
    edit(keeper, 'look', { body: 'Old' });
    await wait(500);

    const words = sent(2)?.texts?.[0]?.body as Splice;

    for (const before of ['Old', 'One', 'Two']) {
      expect(words.over).toContain(fingerprint(before));
      expect(splice(before, words)).toBe('Old');
    }
  });

  it('stay on the page and are sent whole when another computer has changed the text unseen', async function () {
    const keeper = open(makeCard(7, [makeText('look', LONG)]));

    edit(keeper, 'look', { body: `${LONG}Один.` });
    await wait(500);
    edit(keeper, 'look', { body: `${LONG}Один. Два.` });
    keeper.send(true);
    await posts[0]?.lose();
    keeper.send(true);
    await posts[1]?.refuse(409, ['look']);

    expect(read(keeper)).toEqual({ look: `${LONG}Один. Два.` });
    expect(sent(2)).toEqual({ texts: [{ id: 'look', body: `${LONG}Один. Два.` }] });
  });

  it('are known to be older than a message whose answer was heard, whatever was lost in between', async function () {
    const keeper = open(makeCard(1, [makeText('look', 'A')]));

    for (const body of ['AB', 'ABC', 'ABCD']) {
      edit(keeper, 'look', { body });
      keeper.send(true);
    }

    await posts[2]?.lose();
    await posts[0]?.lose();
    edit(keeper, 'look', { body: 'ABC' });
    await posts[1]?.answer(3);

    // The last message may have arrived.
    expect(keeper.isSaved()).toBe(false);
    await wait(500);

    const words = sent(3)?.texts?.[0]?.body as Splice;

    expect(splice('ABCD', words)).toBe('ABC');
  });

  it('are not given up when an older message is refused', async function () {
    const keeper = open(makeCard(1, [makeText('look', 'Grey')]));

    edit(keeper, 'look', { body: 'Grey eyes' });
    await wait(500);
    await posts[0]?.lose();
    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    edit(keeper, 'look', { body: 'Grey hair' });
    keeper.send(true);
    edit(keeper, 'look', { body: 'Grey' });
    await posts[1]?.refuse(409, ['look']);
    await posts[2]?.answer(4);
    await wait(500);

    // The last message has put hair there, which she has taken back.
    expect(sent(3)).toEqual({ texts: [{ id: 'look', body: 'Grey' }] });
  });
});

describe('two messages that bring words of the same text', function () {
  it('leave the text to another computer once the later one is known to have been written over', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    edit(keeper, 'look', { body: 'Grey eyes' });
    keeper.send(true);
    keeper.accept(makeCard(4, [makeText('look', 'Green'), makeText('goal')]));
    await posts[1]?.answer(3);
    expect(read(keeper)).toEqual({ look: 'Green', goal: '' });

    // The earlier one has still not been answered, and has no say in it any more.
    keeper.accept(makeCard(5, [makeText('look', 'Blue'), makeText('goal')]));
    expect(read(keeper)).toEqual({ look: 'Blue', goal: '' });
    await posts[0]?.answer(2);
    await wait(5000);
    expect(read(keeper)).toEqual({ look: 'Blue', goal: '' });
    expect(posts).toHaveLength(2);
  });

  it('keep the words on the page while one of them may still bring them', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    edit(keeper, 'look', { body: 'Grey eyes' });
    keeper.send(true);
    await posts[0]?.lose();
    edit(keeper, 'goal', { body: 'To sail' });
    keeper.send(true);

    // Another computer has written there after the second, so the third is refused with all it brings.
    await posts[2]?.refuse(409, ['look']);
    expect(read(keeper)).toEqual({ look: 'Grey eyes', goal: 'To sail' });
    await posts[1]?.answer(3);
    await wait(500);
    expect(sent(3)).toEqual({ texts: [{ id: 'goal', body: 'To sail' }] });
  });
});

describe('what could not be saved', function () {
  it('stays on the page and is sent again', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'Grey eyes' });
    await wait(500);
    await posts[0]?.lose();
    expect(keeper.read().state).toBe('failed');
    expect(keeper.isAtRisk()).toBe(true);
    expect(read(keeper)).toEqual({ look: 'Grey eyes', goal: '' });

    keeper.saveAgain();
    expect(sent(1)).toEqual({ texts: [{ id: 'look', body: 'Grey eyes' }] });
    await posts[1]?.answer(2);
    expect(keeper.read().state).toBe('saved');
    expect(keeper.isAtRisk()).toBe(false);
  });

  // The answer was lost, and the server has the change all the same.
  it('is written once more when it was taken back meanwhile', async function () {
    const keeper = open(makeCard(1, [makeText('look', 'Grey'), makeText('goal')]));

    edit(keeper, 'look', { removed: true });
    await wait(500);
    await posts[0]?.lose();
    edit(keeper, 'look', { removed: false });
    await wait(500);

    expect(sent(1)).toEqual({ texts: [{ id: 'look', removed: false }] });
    expect(keeper.read().state).toBe('failed');
    await posts[1]?.answer(3);
    expect(keeper.read().state).toBe('saved');
  });

  it('is sent again together with what was written since, and is then known to be there', async function () {
    const keeper = open();

    rename(keeper, 'Anna Berg');
    await wait(500);
    await posts[0]?.lose();
    edit(keeper, 'goal', { body: 'To sail' });
    await wait(500);
    expect(sent(1)).toEqual({ name: 'Anna Berg', texts: [{ id: 'goal', body: 'To sail' }] });

    await posts[1]?.answer(3);
    edit(keeper, 'goal', { body: 'To sail far' });
    await wait(500);
    expect(sent(2)).toEqual({ texts: [{ id: 'goal', body: 'To sail far' }] });
  });

  it('is not brought back by a page that was read meanwhile, once it was taken back', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    await posts[0]?.lose();
    edit(keeper, 'look', { body: '' });
    keeper.accept(makeCard(2, [makeText('look', 'Grey'), makeText('goal')]));

    expect(read(keeper)).toEqual({ look: '', goal: '' });
    await wait(500);
    expect(sent(1)).toEqual({ texts: [{ id: 'look', body: '' }] });
  });

  it('is let go when the server has refused it and it was taken back', async function () {
    const keeper = open(makeCard(1, [makeText('look', 'Grey'), makeText('goal')]));

    edit(keeper, 'look', { body: 'Grey e' });
    await wait(500);
    await posts[0]?.refuse(401);
    edit(keeper, 'look', { body: 'Grey' });

    expect(keeper.isSaved()).toBe(true);
    expect(keeper.hasFailed()).toBe(false);
    expect(keeper.isSignedOut()).toBe(false);
    keeper.saveAgain();
    await wait(5000);
    expect(posts).toHaveLength(1);
  });

  // By then another computer may have written there, and here nothing of the text is changed.
  it('is taken back only from over the words that were in doubt', async function () {
    const news: News[] = [];
    const keeper = open(makeCard(1, [makeText('look', 'Grey'), makeText('goal')]), function note(one: News): void {
      news.push(one);
    });

    edit(keeper, 'look', { body: 'Grey eyes' });
    edit(keeper, 'goal', { name: 'Dream' });
    await wait(500);
    await posts[0]?.lose();
    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);

    const words = sent(1)?.texts?.[0]?.body as Splice;

    expect(words.over).toEqual([fingerprint('Grey'), fingerprint('Grey eyes')]);
    expect(splice('Grey eyes', words)).toBe('Grey');
    expect(splice('Grey', words)).toBe('Grey');

    // The server has other words there: those stay, and the rest is written.
    await posts[1]?.refuse(409, ['look']);
    expect(sent(2)).toEqual({ texts: [{ id: 'goal', name: 'Dream' }] });
    await posts[2]?.answer(3);
    expect(keeper.read().state).toBe('saved');
    expect(news.at(-1)).toBe('behind');
  });

  // Any of the lost messages may be the last that has arrived.
  it('is taken back from over the words of every message that was lost', async function () {
    const keeper = open(makeCard(1, [makeText('look', 'One. Two.')]));

    for (const body of ['One.', 'One. Three. Four.', 'One. Two.']) {
      edit(keeper, 'look', { body });
      await wait(500);
      await posts.at(-1)?.lose();
    }

    keeper.saveAgain();

    const words = sent(3)?.texts?.[0]?.body as Splice;

    for (const before of ['One.', 'One. Three. Four.', 'One. Two.']) {
      expect(words.over).toContain(fingerprint(before));
      expect(splice(before, words)).toBe('One. Two.');
    }
  });

  it('is still taken back in one text when another computer has written in the other', async function () {
    const keeper = open(makeCard(1, [makeText('look', 'Grey'), makeText('goal', 'To sail')]));

    edit(keeper, 'look', { body: 'Grey eyes' });
    edit(keeper, 'goal', { body: 'To sail far' });
    await wait(500);
    await posts[0]?.lose();
    edit(keeper, 'look', { body: 'Grey' });
    edit(keeper, 'goal', { body: 'To sail' });
    await wait(500);
    await posts[1]?.refuse(409, ['look']);

    const left = sent(2)?.texts;

    expect(left).toHaveLength(1);
    expect(left?.[0]?.id).toBe('goal');
    expect(splice('To sail far', left?.[0]?.body as Splice)).toBe('To sail');
  });

  it('leaves the words of another computer alone once it was taken back', async function () {
    const keeper = open(makeCard(1, [makeText('look', 'Grey'), makeText('goal')]));

    edit(keeper, 'look', { body: 'Grey eyes' });
    await wait(500);
    await posts[0]?.lose();
    edit(keeper, 'look', { body: 'Grey' });
    keeper.accept(makeCard(3, [makeText('look', 'Green'), makeText('goal')]));

    expect(read(keeper)).toEqual({ look: 'Green', goal: '' });
    await wait(500);

    // The lost words may have come after those of the other computer, which are put back then.
    const words = sent(1)?.texts?.[0]?.body as Splice;

    expect(splice('Grey eyes', words)).toBe('Green');
    expect(splice('Green', words)).toBe('Green');
    await posts[1]?.refuse(409, ['look']);
    await wait(5000);
    expect(posts).toHaveLength(2);
    expect(keeper.read().state).toBe('saved');
  });

  it('leaves them alone also when they are read while it is taken back', async function () {
    const keeper = open(makeCard(1, [makeText('look', 'Grey'), makeText('goal')]));

    edit(keeper, 'look', { body: 'Grey eyes' });
    await wait(500);
    await posts[0]?.lose();
    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    keeper.accept(makeCard(3, [makeText('look', 'Green'), makeText('goal')]));
    await posts[1]?.refuse(409, ['look']);

    expect(read(keeper)).toEqual({ look: 'Green', goal: '' });
    await wait(5000);
    expect(posts).toHaveLength(2);
  });

  it('is at rest when the only words in doubt turn out not to be there', async function () {
    const news: News[] = [];
    const keeper = open(makeCard(1), function note(one: News): void {
      news.push(one);
    });

    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    await posts[0]?.lose();
    edit(keeper, 'look', { body: '' });
    await wait(500);
    await posts[1]?.refuse(409, ['look']);

    expect(keeper.read().state).toBe('saved');
    expect(news.at(-1)).toBe('behind');
    await wait(5000);
    expect(posts).toHaveLength(2);
  });

  it('is followed by another try when it was asked for while the last one was on its way', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    await posts[0]?.refuse(401);
    keeper.saveAgain();
    expect(posts).toHaveLength(2);

    // She is signed in again, and the answer to the try before that comes only now.
    keeper.saveAgain();
    expect(posts).toHaveLength(2);
    await posts[1]?.refuse(401);
    expect(posts).toHaveLength(3);
    await posts[2]?.lose();
    await wait(5000);
    expect(posts).toHaveLength(3);
  });

  // As when a phone is locked and unlocked again.
  it('is followed by another try only when nothing is on its way any more', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    edit(keeper, 'goal', { body: 'To sail' });
    keeper.send(true);
    keeper.saveAgain();
    await posts[0]?.lose();
    expect(posts).toHaveLength(2);
    await posts[1]?.lose();
    expect(sent(2)).toEqual({ texts: [{ id: 'look', body: 'Grey' }, { id: 'goal', body: 'To sail' }] });
  });

  it('is not tried again by itself when the message that was asked for once more has been answered', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    keeper.saveAgain();
    await posts[0]?.answer(2);
    edit(keeper, 'look', { body: 'Grey eyes' });
    await wait(500);
    await posts[1]?.lose();
    await wait(5000);
    expect(posts).toHaveLength(2);
  });

  it('is no failure when a later message has brought it', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    edit(keeper, 'goal', { body: 'To sail' });
    keeper.send(true);
    await posts[1]?.answer(2);
    await posts[0]?.lose();
    expect(keeper.read().state).toBe('saved');
  });

  it('is in the way of nothing that is sent when the page may be gone', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    await posts[0]?.lose();
    keeper.saveAgain();
    keeper.send(true);

    // The second message brings the doubtful part already.
    expect(posts).toHaveLength(2);
    expect(keeper.isSaved()).toBe(false);
  });

  it('may have been taken with something from elsewhere, so the page is read again', async function () {
    const news: News[] = [];
    const keeper = open(makeCard(1), function note(one: News): void {
      news.push(one);
    });

    rename(keeper, 'Anna Berg');
    await wait(500);
    await posts[0]?.lose();
    keeper.saveAgain();
    await posts[1]?.answer(2);

    expect(news.at(-1)).toBe('behind');
  });

  it('is given up on when no answer comes, and does not hold up the rest', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    edit(keeper, 'goal', { body: 'To sail' });
    await wait(6000);
    expect(keeper.isAtRisk()).toBe(true);
    expect(keeper.hasFailed()).toBe(false);

    await wait(20_000);
    expect(keeper.hasFailed()).toBe(true);

    keeper.saveAgain();
    expect(sent(1)).toEqual({ texts: [{ id: 'look', body: 'Grey' }, { id: 'goal', body: 'To sail' }] });
  });

  it('says so when the author is signed out', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    await posts[0]?.refuse(401);
    expect(keeper.isSignedOut()).toBe(true);

    keeper.saveAgain();
    await posts[1]?.answer(2);
    expect(keeper.isSignedOut()).toBe(false);
    expect(keeper.read().state).toBe('saved');
  });
});

describe('a long text', function () {
  it('is sent as what was put in the place of what, for the words the server has', async function () {
    const keeper = open(makeCard(7, [makeText('look', LONG)]));

    edit(keeper, 'look', { body: `${LONG.slice(0, 12)}Анна! ${LONG.slice(12)}` });
    await wait(500);

    expect(sent(0)).toEqual({ texts: [{ id: 'look', body: { over: [fingerprint(LONG)], from: 12, rest: LONG.length - 12, words: 'Анна! ' } }] });
    expect(posts[0]?.lasting).toBe(true);
  });

  it('is sent as a second difference over the first, whatever else has been written meanwhile', async function () {
    const keeper = open(makeCard(7, [makeText('look', LONG)]));

    edit(keeper, 'look', { body: `${LONG}Один.` });
    await wait(500);
    edit(keeper, 'look', { body: `${LONG}Один. Два.` });
    keeper.send(true);

    const first = sent(0)?.texts?.[0]?.body as Splice;
    const second = sent(1)?.texts?.[0]?.body as Splice;
    const between: string = splice(LONG, first);

    // The first one may be lost.
    for (const before of [LONG, between]) {
      expect(second.over).toContain(fingerprint(before));
      expect(splice(before, second)).toBe(`${LONG}Один. Два.`);
    }
  });

  it('is sent whole when the server has other words by now', async function () {
    const keeper = open(makeCard(7, [makeText('look', LONG)]));

    edit(keeper, 'look', { body: `${LONG}Конец.` });
    await wait(500);
    await posts[0]?.refuse(409, ['look']);

    expect(keeper.read().state).toBe('saving');
    expect(sent(1)).toEqual({ texts: [{ id: 'look', body: `${LONG}Конец.` }] });
    await posts[1]?.answer(9);
    expect(keeper.isSaved()).toBe(true);

    // From here on both sides have the same words again.
    edit(keeper, 'look', { body: `${LONG}Конец. Да.` });
    await wait(500);
    expect(sent(2)?.texts?.[0]?.body).toHaveProperty('words', ' Да.');
  });

  it('is sent whole while words of another text are still only taken back', async function () {
    const keeper = open(makeCard(7, [makeText('look', LONG), makeText('goal', 'To sail')]));

    edit(keeper, 'look', { body: `${LONG}Конец.` });
    edit(keeper, 'goal', { body: 'To sail far' });
    await wait(500);
    await posts[0]?.lose();
    edit(keeper, 'goal', { body: 'To sail' });
    await wait(500);
    await posts[1]?.refuse(409, ['look']);

    const [look, goal] = sent(2)?.texts ?? [];

    expect(look).toEqual({ id: 'look', body: `${LONG}Конец.` });
    expect(splice('To sail far', goal?.body as Splice)).toBe('To sail');
    expect(read(keeper)).toEqual({ look: `${LONG}Конец.`, goal: 'To sail' });
  });

  it('is sent as a difference that fits also the words of a lost message', async function () {
    const keeper = open(makeCard(7, [makeText('look', LONG)]));

    edit(keeper, 'look', { body: `${LONG}Один.` });
    await wait(500);
    await posts[0]?.lose();
    edit(keeper, 'look', { body: `${LONG}Один. Два.` });
    await wait(500);

    const words = sent(1)?.texts?.[0]?.body as Splice;

    for (const before of [LONG, `${LONG}Один.`]) {
      expect(words.over).toContain(fingerprint(before));
      expect(splice(before, words)).toBe(`${LONG}Один. Два.`);
    }
  });

  it('is at rest when the words were taken back before the server refused them', async function () {
    const keeper = open(makeCard(7, [makeText('look', LONG)]));

    edit(keeper, 'look', { body: `${LONG}Конец.` });
    await wait(500);
    edit(keeper, 'look', { body: LONG });
    await posts[0]?.refuse(409, ['look']);

    expect(keeper.read().state).toBe('saved');
  });

  it('has no room beside the page when even the difference is too large', function () {
    const keeper = open();

    expect(keeper.measureWaiting()).toBe(0);
    edit(keeper, 'look', { body: LONG });
    expect(hasRoom(keeper.measureWaiting())).toBe(false);
  });

  it('makes the browser ask while more is on its way than outlives the page', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: LONG });
    await wait(500);
    expect(posts[0]?.lasting).toBe(false);
    expect(keeper.isAtRisk()).toBe(true);
    await posts[0]?.answer(2);
    expect(keeper.isAtRisk()).toBe(false);
  });

  it('is sent whole when a difference would be larger', async function () {
    const keeper = open(makeCard(7, [makeText('look', LONG)]));

    edit(keeper, 'look', { body: `${LONG}Один.` });
    await wait(500);
    await posts[0]?.lose();
    edit(keeper, 'look', { body: `Ноль. ${LONG}Один. Два.` });
    await wait(500);
    expect(sent(1)).toEqual({ texts: [{ id: 'look', body: `Ноль. ${LONG}Один. Два.` }] });
  });

  it('is sent as a difference also when it is shorter, once other cards have taken the room', async function () {
    const words: string = 'a'.repeat(25_000);

    for (const id of ['one', 'two']) {
      const other = open(makeCard(1, undefined, id));

      edit(other, 'look', { body: words });
      other.send();
    }

    const keeper = open(makeCard(1, [makeText('look', words)], 'three'));

    edit(keeper, 'look', { body: `${words}b` });
    await wait(500);
    expect(sent(2)?.texts?.[0]?.body).toHaveProperty('words', 'b');
    expect(posts[2]?.lasting).toBe(true);
  });

  it('shares what a browser can still send with the other cards', async function () {
    // 29 KB each, so that a third one has no room beside two of them.
    const words: string = 'a'.repeat(29_000);

    for (const id of ['one', 'two']) {
      const keeper = open(makeCard(1, undefined, id));

      edit(keeper, 'look', { body: words });
      keeper.send();
    }

    expect(posts.map(function isLasting({ lasting }): boolean {
      return lasting;
    })).toEqual([true, true]);

    const third = open(makeCard(1, undefined, 'three'));

    edit(third, 'look', { body: words });
    expect(hasRoom(third.measureWaiting())).toBe(false);

    // A message that is lost takes up no room either.
    await posts[0]?.lose();
    expect(hasRoom(third.measureWaiting())).toBe(true);
  });
});

describe('a name with a space at its end', function () {
  it('keeps the space while she writes, when it is saved and when the page is read again', async function () {
    const keeper = open();

    rename(keeper, 'Anna ');
    rename(keeper, 'Anna B');
    rename(keeper, 'Anna Be ');
    await wait(500);
    expect(sent(0)).toEqual({ name: 'Anna Be' });
    await posts[0]?.answer(2);
    expect(keeper.read().draft.name).toBe('Anna Be ');
    expect(keeper.isSaved()).toBe(true);

    keeper.accept({ ...makeCard(2), name: 'Anna Be' });
    expect(keeper.read().draft.name).toBe('Anna Be ');

    keeper.accept({ ...makeCard(3), name: 'Berta' });
    expect(keeper.read().draft.name).toBe('Berta');
  });
});

describe('a text that says the same', function () {
  it('stays the same object while another one is written, also when both are unsaved', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    await posts[0]?.lose();

    const [before] = keeper.read().draft.texts;

    edit(keeper, 'goal', { body: 'To sail' });
    expect(keeper.read().draft.texts[0]).toBe(before);
  });
});

describe('what another window has written', function () {
  it('stays when a page that was read before it comes after an answer that was late', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    keeper.accept(makeCard(3, [makeText('look', 'Grey'), makeText('goal', 'To sail')]));
    await posts[0]?.answer(2);
    keeper.accept(makeCard(2, [makeText('look', 'Grey'), makeText('goal')]));

    expect(read(keeper)).toEqual({ look: 'Grey', goal: 'To sail' });
  });

  it('is followed as long as it goes on, once the own words were taken back', async function () {
    const keeper = open(makeCard(1, [makeText('look', 'Old')]));

    edit(keeper, 'look', { body: 'Old eyes' });
    await wait(500);
    edit(keeper, 'look', { body: 'Old' });

    // The other computer has written twice, and in between the message has gone over its words.
    keeper.accept(makeCard(2, [makeText('look', 'Green')]));
    keeper.accept(makeCard(3, [makeText('look', 'Old eyes')]));
    keeper.accept(makeCard(4, [makeText('look', 'Green eyes')]));
    expect(read(keeper)).toEqual({ look: 'Green eyes' });

    await posts[0]?.answer(3);
    await wait(5000);
    expect(read(keeper)).toEqual({ look: 'Green eyes' });
    expect(posts).toHaveLength(1);
  });

  it('takes the place of what was not touched here, and of nothing else', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'Grey' });
    rename(keeper, 'Anna ');
    keeper.accept(makeCard(2, [makeText('look', 'Green'), makeText('goal', 'To sail')]));

    expect(read(keeper)).toEqual({ look: 'Grey', goal: 'To sail' });
    expect(keeper.read().draft.name).toBe('Anna ');
    await wait(500);
    expect(sent(0)).toEqual({ texts: [{ id: 'look', body: 'Grey' }] });
  });

  it('is not undone by a page that was read before it', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'Grey eyes' });
    await wait(500);
    await posts[0]?.answer(2);
    keeper.accept(makeCard(1));

    expect(read(keeper)).toEqual({ look: 'Grey eyes', goal: '' });
  });

  it('is asked for as long as it was written before the own words and is not there', async function () {
    const news: News[] = [];
    const keeper = open(makeCard(1), function note(one: News): void {
      if (one !== 'changed')
        news.push(one);
    });

    // The other window was first, and the page that was read between the two writes comes too late.
    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    await posts[0]?.answer(3);
    keeper.accept(makeCard(2, [makeText('look'), makeText('goal', 'To sail')]));
    expect(read(keeper)).toEqual({ look: 'Grey', goal: '' });
    expect(news).toEqual(['behind']);

    edit(keeper, 'look', { body: 'Grey eyes' });
    await wait(500);
    await posts[1]?.answer(4);
    expect(news).toEqual(['behind', 'behind']);

    keeper.accept(makeCard(4, [makeText('look', 'Grey eyes'), makeText('goal', 'To sail')]));
    expect(read(keeper)).toEqual({ look: 'Grey eyes', goal: 'To sail' });

    edit(keeper, 'look', { body: 'Grey eyes.' });
    await wait(500);
    await posts[2]?.answer(5);
    expect(news).toEqual(['behind', 'behind', 'written']);
  });

  it('does not bring back what was changed again while the first change was on its way', async function () {
    const keeper = open(makeCard(1, [makeText('look', 'Grey'), makeText('goal')]));

    edit(keeper, 'look', { removed: true });
    await wait(500);
    edit(keeper, 'look', { removed: false });
    keeper.accept(makeCard(2, [makeText('goal')]));
    expect(read(keeper)).toEqual({ look: 'Grey', goal: '' });

    await posts[0]?.answer(2);
    await wait(500);
    expect(sent(1)).toEqual({ texts: [{ id: 'look', removed: false }] });
  });

  it('stays when it was written over the own words before their answer came', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    keeper.accept(makeCard(3, [makeText('look', 'Green'), makeText('goal')]));
    await posts[0]?.answer(2);

    expect(read(keeper)).toEqual({ look: 'Green', goal: '' });
    await wait(5000);
    expect(posts).toHaveLength(1);
  });

  it('gives way to the same words when the author has written them once more', async function () {
    const keeper = open();

    edit(keeper, 'look', { body: 'Grey' });
    await wait(500);
    keeper.accept(makeCard(3, [makeText('look', 'Green'), makeText('goal')]));
    edit(keeper, 'look', { body: 'Gre' });
    edit(keeper, 'look', { body: 'Grey' });
    await posts[0]?.answer(2);

    expect(read(keeper)).toEqual({ look: 'Grey', goal: '' });
    await wait(500);
    expect(sent(1)).toEqual({ texts: [{ id: 'look', body: 'Grey' }] });
  });

  it('shows in a text that comes back, as nothing was heard of it while it was removed', async function () {
    const news: News[] = [];
    const keeper = open(makeCard(1, [makeText('look', 'Grey'), makeText('goal', 'To sail'), makeText('secret', 'None')]), function note(one: News): void {
      news.push(one);
    });

    edit(keeper, 'goal', { removed: true });
    await wait(500);
    await posts[0]?.answer(2);
    keeper.accept(makeCard(2, [makeText('look', 'Grey'), makeText('secret', 'None')]));
    expect(read(keeper)).toEqual({ look: 'Grey', secret: 'None' });

    // It comes back to its place, and the page is read again for its words.
    edit(keeper, 'goal', { removed: false });
    await wait(500);
    expect(sent(1)).toEqual({ texts: [{ id: 'goal', removed: false }] });
    expect(Object.keys(read(keeper))).toEqual(['look', 'goal', 'secret']);
    await posts[1]?.answer(3);
    expect(news.at(-1)).toBe('behind');

    keeper.accept(makeCard(3, [makeText('look', 'Grey'), makeText('goal', 'To sail far'), makeText('secret', 'None')]));
    expect(read(keeper)).toEqual({ look: 'Grey', goal: 'To sail far', secret: 'None' });
  });
});
