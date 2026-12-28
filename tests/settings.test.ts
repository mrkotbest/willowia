import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { addBook, openTree } from './books.ts';
import { chooseInList, chooseInMenu, isChange, untilSaved } from './choices.ts';
import { holdBack } from './hold-back.ts';
import { expectSoundScreen, LOW_WINDOWS } from './screen.ts';
import { inventAddress, signIn } from './sign-in.ts';

const PREFERENCES = [
  { accepted: 'de', language: 'en' },
  { accepted: 'ru,en', language: 'ru' },
  { accepted: 'de,ru;q=0.8,en;q=0.5', language: 'ru' },
  { accepted: 'ru;q=0.5,en;q=0.6', language: 'en' },
  { accepted: 'en;q=0,ru-RU;q=0.1', language: 'ru' },
];

for (const { accepted, language } of PREFERENCES) {
  test(`a browser that asks for ${accepted} gets ${language}`, async function run({ request }): Promise<void> {
    const response = await request.get('/', { headers: { 'Accept-Language': accepted } });

    expect(await response.text()).toContain(`<html lang="${language}"`);
  });
}

test.describe('in a Russian browser', function russian(): void {
  test.use({ locale: 'ru-RU' });

  test('English can be chosen, is remembered, and can be given back to the browser', async function run({ page }): Promise<void> {
    await page.goto('/');
    await chooseInMenu(page, 'Язык', 'English');
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();

    await page.goto('/privacy');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1, name: 'Privacy policy' })).toBeVisible();

    await chooseInMenu(page, 'Language', 'As in the browser');
    await expect(page.getByRole('heading', { level: 1, name: 'Политика конфиденциальности' })).toBeVisible();
  });

  test('language and theme are chosen in the menus with the keyboard alone', async function run({ page }): Promise<void> {
    const language = page.getByRole('button', { name: 'Язык' });

    await page.goto('/');
    await expect(language).toBeEnabled();
    await language.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitemradio', { name: 'Русский' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 1, name: 'The whole world' })).toBeAttached();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Language' })).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Theme' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitemradio', { name: 'Light' })).toBeFocused();
    await page.keyboard.press('End');
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'system');
  });
});

test.describe('before the scripts arrive', function bare(): void {
  test.use({ locale: 'en-GB', javaScriptEnabled: false });

  test('what needs them cannot be pressed', async function run({ page }): Promise<void> {
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Language' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Theme' })).toBeDisabled();
    await expect(page.getByRole('radio', { name: 'The meeting' })).toBeDisabled();
  });
});

test.describe('of an author who is signed in', function signedIn(): void {
  test.use({ locale: 'en-GB' });

  test.beforeEach(async function enter({ page }): Promise<void> {
    await signIn(page, inventAddress());
  });

  test('the settings open over the page, and the focus comes back however they close', async function run({ page }): Promise<void> {
    const opener = page.getByRole('button', { name: 'Profile and settings' });
    const settings = page.getByRole('dialog', { name: 'Look' });

    for (const close of [pressEscape, pressCross, goBack]) {
      await opener.click();
      await page.getByRole('menuitem', { name: 'Settings' }).click();
      await expect(settings).toBeVisible();
      await expect(page).toHaveURL('/books?settings=look');

      await close(page);
      await expect(settings).toHaveCount(0);
      await expect(page).toHaveURL('/books');
      await expect(opener).toBeFocused();
    }
  });

  test('an address leads into the settings, and closing them stays on the page', async function run({ page }): Promise<void> {
    await page.goto('/books?settings=profile');
    await expect(page.getByRole('dialog', { name: 'Profile' })).toBeVisible();
    await expect(page.getByText('Signed in as')).toBeVisible();
    await expectSoundScreen(page);

    await pressEscape(page);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page).toHaveURL('/books');
    await expect(page.getByRole('heading', { name: 'No books yet' })).toBeVisible();
  });

  test('every choice acts at once and is sent with the next page', async function run({ page, colorScheme }): Promise<void> {
    const sample = page.getByText('The lamp goes out');
    const theme: string = colorScheme === 'dark' ? 'light' : 'dark';

    await page.goto('/books?settings=look');
    await untilSaved(page, function chooseTheme(): Promise<void> {
      return page.getByRole('button', { name: colorScheme === 'dark' ? 'Light' : 'Dark' }).click();
    });
    await untilSaved(page, function chooseColour(): Promise<void> {
      return page.getByRole('button', { name: 'Berry', exact: true }).click();
    });
    await chooseInList(page, 'Typeface of texts', 'Source Serif');
    await expect(sample).toHaveCSS('font-family', /^"?Source Serif 4/);

    await page.getByRole('slider', { name: 'Size of texts' }).focus();
    await untilSaved(page, function enlarge(): Promise<void> {
      return page.keyboard.press('End');
    });
    await expect(sample).toHaveCSS('font-size', '20px');
    await expectSoundScreen(page);

    await chooseInList(page, 'Language', 'Русский');
    await expect(page.getByRole('dialog', { name: 'Вид' })).toBeVisible();

    // The answer itself holds the look, so there is nothing to change when the scripts arrive.
    const answer: string = await (await page.request.get('/books')).text();

    expect(answer).toContain(`<html lang="ru" data-theme="${theme}" data-colour="berry" data-typeface="source" data-size="20"`);
  });

  test('a choice that could not be kept is taken back and said so', async function run({ page, colorScheme }): Promise<void> {
    const notices = page.getByRole('region', { name: 'Notices' });

    await page.route('**/*', function fail(route): Promise<void> {
      return isChange(route.request()) ? route.abort() : route.continue();
    });
    await page.getByRole('button', { name: 'Profile and settings' }).click();
    await page.getByRole('menuitem', { name: 'Settings' }).click();
    await page.getByRole('button', { name: 'Willow', exact: true }).click();

    // The window with the settings lies over the whole page, and the notice over the window. It stays under the pointer.
    await notices.getByText('Not saved').hover();
    await expect(page.locator('html')).toHaveAttribute('data-colour', 'dusk');
    await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme ?? '');
    await expectSoundScreen(page);

    // Until it has the focus, a screen reader is told of the notice by a hidden twin and not shown the notice itself.
    await notices.getByRole('button', { name: 'Close', includeHidden: true }).click();
    await expect(notices.getByText('Not saved')).toHaveCount(0);
    await expect(page.getByRole('dialog', { name: 'Look' })).toBeVisible();
  });

  test('a choice that is still being kept shows, and holds nothing up', async function run({ page }): Promise<void> {
    const look = page.locator('html');

    await page.goto('/books?settings=look');
    await expect(page.getByRole('dialog', { name: 'Look' })).toBeVisible();

    const letGo = await holdBack(page, isChange);

    await page.getByRole('button', { name: 'Berry', exact: true }).click();
    await expect(look).toHaveAttribute('data-colour', 'berry');
    await pressEscape(page);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(look).toHaveAttribute('data-colour', 'berry');

    const answer = page.waitForResponse(function isAnswer(response): boolean {
      return isChange(response.request());
    });

    letGo();
    await (await answer).finished();
    await expect(look).toHaveAttribute('data-colour', 'berry');

    const tab = await page.context().newPage();

    await tab.goto('/books');
    await expect(tab.locator('html')).toHaveAttribute('data-colour', 'berry');
    await expect(look).toHaveAttribute('data-colour', 'berry');
  });

  test('the settings are walked through with the keyboard alone', async function run({ page }): Promise<void> {
    await page.goto('/books?settings=look');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('combobox', { name: 'Language' }).focus();

    await page.keyboard.press('Tab');
    await expect(page.getByRole('group', { name: 'Theme' }).locator(':focus')).toHaveCount(1);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('group', { name: 'Colour' }).locator(':focus')).toHaveCount(1);
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-colour', 'willow');

    await page.keyboard.press('Tab');
    await expect(page.getByRole('combobox', { name: 'Typeface of texts' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('option', { name: 'Golos' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('option', { name: 'Onest' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-typeface', 'onest');
    await expect(page.getByRole('combobox', { name: 'Typeface of texts' })).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(page.getByRole('slider', { name: 'Size of texts' })).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('html')).toHaveAttribute('data-size', '18');
  });

  test('from a book the settings lead to the profile and out of the account with the keyboard alone', async function run({ page, viewport }): Promise<void> {
    const profile = page.getByRole('dialog', { name: 'Profile' });

    await addBook(page, 'Winter Post');

    const book: string = new URL(page.url()).pathname;
    const tree = await openTree(page);

    await tree.getByRole('button', { name: 'Profile and settings' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitem', { name: 'Settings' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(`${book}?settings=look`);

    if ((viewport?.width ?? 0) < 640) {
      await page.getByRole('combobox', { name: 'Settings' }).focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('option', { name: 'Look' })).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await expect(page.getByRole('option', { name: 'Profile' })).toBeFocused();
    } else {
      await page.getByRole('navigation', { name: 'Settings' }).getByRole('button', { name: 'Profile' }).focus();
    }

    await page.keyboard.press('Enter');
    await expect(profile).toBeVisible();
    await expect(page).toHaveURL(`${book}?settings=profile`);
    await expectSoundScreen(page);

    await profile.getByRole('button', { name: 'Sign out' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
  });

  test('the menu of the author changes the theme and signs out', async function run({ page, colorScheme }): Promise<void> {
    const theme: string = colorScheme === 'dark' ? 'Light' : 'Dark';
    const choice = page.getByRole('menuitemradio', { name: theme });

    await page.getByRole('button', { name: 'Profile and settings' }).click();
    await page.getByRole('menuitem', { name: 'Theme' }).click();
    await expect(choice).toBeVisible();
    await expectSoundScreen(page);
    await untilSaved(page, function choose(): Promise<void> {
      return choice.click();
    });
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme.toLowerCase());

    // On a phone the themes lie over the menu they came from.
    await page.keyboard.press('Escape');
    await page.getByRole('menuitem', { name: 'Sign out' }).click();
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
  });

  test('signing out that did not work is said', async function run({ page }): Promise<void> {
    const notice = page.getByRole('region', { name: 'Notices' }).getByText('Signing out did not work');

    await page.route('**/*', function fail(route): Promise<void> {
      return isChange(route.request()) ? route.abort() : route.continue();
    });
    await page.getByRole('button', { name: 'Profile and settings' }).click();
    await page.getByRole('menuitem', { name: 'Sign out' }).click();
    await expect(notice).toBeVisible();
    await expect(page).toHaveURL('/books');

    await page.goto('/books?settings=profile');
    await page.getByRole('dialog', { name: 'Profile' }).getByRole('button', { name: 'Sign out' }).click();
    await expect(notice).toBeVisible();
    await expect(page.getByRole('dialog', { name: 'Profile' })).toBeVisible();
  });

  test('what shows no words says its name under the pointer and with the focus', async function run({ page }): Promise<void> {
    await page.goto('/books?settings=look');
    await page.getByRole('button', { name: 'Close' }).hover();
    await expect(page.getByText('Close', { exact: true })).toBeVisible();

    await page.getByRole('group', { name: 'Theme' }).getByRole('button').first().focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Willow', exact: true })).toBeFocused();
    await expect(page.getByText('Willow', { exact: true })).toBeVisible();
  });

  test('one press of Escape closes the settings where nothing else is open', async function run({ page, viewport }): Promise<void> {
    const theme = page.getByRole('group', { name: 'Theme' });
    const hint = page.getByText('Light', { exact: true }).filter({ visible: true });

    await page.goto('/books?settings=look');
    await expect(page.getByRole('dialog', { name: 'Look' })).toBeVisible();
    await page.getByRole('combobox', { name: 'Language' }).focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Home');
    await expect(theme.getByRole('button', { name: 'Light' })).toBeFocused();

    // On a phone the icons have no names, so a tooltip is open there and goes first.
    if ((viewport?.width ?? 0) < 640) {
      await expect(hint).toHaveCount(1);
      await pressEscape(page);
      await expect(hint).toHaveCount(0);
    }

    await pressEscape(page);
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  for (const viewport of LOW_WINDOWS) {
    test(`the settings fit a window of ${viewport.width} by ${viewport.height}`, async function run({ page }): Promise<void> {
      await page.setViewportSize(viewport);
      await page.goto('/books?settings=look');

      const title = viewport.width < 640 ? page.getByRole('combobox', { name: 'Settings' }) : page.getByRole('heading', { name: 'Look' });
      const sample = page.getByText('The lamp goes out');

      await expect(title).toBeInViewport({ ratio: 1 });
      await expect(sample).not.toBeInViewport({ ratio: 1 });
      await sample.scrollIntoViewIfNeeded();
      await expect(sample).toBeInViewport({ ratio: 1 });
      await expect(title).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('button', { name: 'Close' })).toBeInViewport({ ratio: 1 });
      await expectSoundScreen(page);
    });
  }
});

async function pressEscape(page: Page): Promise<void> {
  await page.keyboard.press('Escape');
}

async function pressCross(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Close' }).click();
}

async function goBack(page: Page): Promise<void> {
  await page.goBack();
}
