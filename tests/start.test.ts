import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { expectSoundScreen } from './screen.ts';

const ENGLISH: string = 'The whole world of your novel at hand';
const RUSSIAN: string = 'Весь мир вашего романа под рукой';

test.describe('in a Russian browser', function russian(): void {
  test.use({ locale: 'ru-RU' });

  test('the start page is in Russian and says nothing of invitations', async function run({ page }): Promise<void> {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1, name: RUSSIAN })).toBeVisible();
    await expect(page.getByText(ENGLISH)).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Войти' })).toBeVisible();
    await expect(page.getByText(/приглаш/i)).toHaveCount(0);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
    await expectSoundScreen(page);
  });

  // The Russian words are the longer ones.
  test('the words of the links never cover one another', async function run({ page }): Promise<void> {
    await page.goto('/');

    for (const [event, count] of [['Знакомство', 2], ['Пожар', 3], ['Суд', 4]] as const) {
      await page.getByText(event).click();
      await expect(findLinks(page)).toHaveCount(count);
      expect(await listCovered(findLinks(page))).toEqual([]);
    }
  });
});

test.describe('in an English browser', function english(): void {
  test.use({ locale: 'en-GB' });

  test('the start page is in English and says nothing of invitations', async function run({ page }): Promise<void> {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1, name: ENGLISH })).toBeVisible();
    await expect(page.getByText(RUSSIAN)).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
    await expect(page.getByText(/invit/i)).toHaveCount(0);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expectSoundScreen(page);
  });

  test('the little plot is stepped through event by event', async function run({ page }): Promise<void> {
    await page.goto('/');
    await expectLinks(page, ['friends', 'brother and sister']);

    await page.getByText('The fire').click();
    await expectLinks(page, ['suspects', 'covers for him', 'hides']);

    await page.getByText('The trial').click();
    await expectLinks(page, ['enemies', 'not speaking', 'asks forgiveness', 'evidence']);
    await expectSoundScreen(page);
  });

  test('the arrow keys step through the plot', async function run({ page }): Promise<void> {
    const events = page.getByRole('group', { name: 'Event' });

    await page.goto('/');
    await expect(events.getByRole('radio', { name: 'The meeting' })).toBeEnabled();
    await events.getByRole('radio', { name: 'The meeting' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(events.getByRole('radio', { name: 'The fire' })).toBeFocused();
    await expectLinks(page, ['suspects', 'covers for him', 'hides']);

    await page.keyboard.press('ArrowLeft');
    await expectLinks(page, ['friends', 'brother and sister']);
  });
});

test('only the typeface in use is fetched, and from our own address', async function run({ page, baseURL }): Promise<void> {
  const addresses: string[] = [];

  page.on('request', function note(request): void {
    addresses.push(request.url());
  });
  await page.goto('/', { waitUntil: 'networkidle' });

  const drawn: string[] = await page.evaluate(async function list(): Promise<string[]> {
    const faces: FontFace[] = Array.from(await document.fonts.ready);

    return faces.filter(function isLoaded({ status }: FontFace): boolean {
      return status === 'loaded';
    }).map(function name({ family }: FontFace): string {
      return family;
    }).filter(function isFetched(family: string): boolean {
      // What stands in until the typeface arrives is made of a font of the system.
      return !family.endsWith('Fallback');
    });
  });
  const preloaded: number = await page.locator('link[rel="preload"][as="font"]').count();

  expect(new Set(drawn)).toEqual(new Set(['Golos Text']));
  // One file for Latin letters and one for Cyrillic.
  expect(preloaded).toBe(2);
  expect(addresses.filter(function isFont(address: string): boolean {
    return address.endsWith('.woff2');
  })).toHaveLength(2);
  expect(addresses.filter(function isForeign(address: string): boolean {
    return !address.startsWith(baseURL ?? '');
  })).toEqual([]);
});

// The names of the two it joins stand before the words of a link, for whoever does not see the threads.
function findLinks(page: Page): Locator {
  return page.getByRole('main').getByRole('listitem').filter({ hasText: ':' });
}

function listCovered(links: Locator): Promise<string[]> {
  return links.evaluateAll(function compare(elements: Element[]): string[] {
    return elements.flatMap(function find(one: Element, index: number): string[] {
      const near = one.getBoundingClientRect();

      return elements.slice(index + 1).filter(function covers(other: Element): boolean {
        const far = other.getBoundingClientRect();

        return near.left < far.right && far.left < near.right && near.top < far.bottom && far.top < near.bottom;
      }).map(function name(other: Element): string {
        return `${one.textContent} | ${other.textContent}`;
      });
    });
  });
}

async function expectLinks(page: Page, words: string[]): Promise<void> {
  await expect(findLinks(page)).toHaveText(words.map(function endWith(word: string): RegExp {
    return new RegExp(`: ${word}$`);
  }));
}
