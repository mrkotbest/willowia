import { expect, test } from '@playwright/test';
import { sql } from 'kysely';
import { connect } from '../src/database/database.ts';
import type { Database } from '../src/database/database.ts';
import { MIGRATIONS, migrate } from '../src/database/migrate.ts';
import { createScratch } from '../tools/scratch.ts';
import type { Scratch } from '../tools/scratch.ts';
import { startSite } from '../tools/site.ts';
import type { Site } from '../tools/site.ts';
import { addBook, listSections, openTree } from './books.ts';
import { expectSoundScreen } from './screen.ts';
import { inventAddress, signIn } from './sign-in.ts';

test.use({ locale: 'en-GB' });

// A site and a database of its own, because what is broken here would fail every other test.
test.describe('on a site whose database fails', function broken(): void {
  let scratch: Scratch;
  let site: Site | undefined;
  let database: Database;

  test.beforeEach(async function start(): Promise<void> {
    scratch = await createScratch(process.env.CLUSTER_URL ?? '');
    await migrate(scratch.url, MIGRATIONS);
    database = connect(scratch.url);
    site = await startSite({ ...JSON.parse(process.env.WORKOS_VARIABLES ?? '{}') as Record<string, string>, DATABASE_URL: scratch.url });
  });

  test.afterEach(async function stop(): Promise<void> {
    await site?.stop();
    await database.destroy();
    await scratch.remove();
  });

  test('a part of a page that did not load says so and can be loaded again, and the tree stays', async function run({ browser }): Promise<void> {
    const context = await browser.newContext({ baseURL: site?.address });
    const page = await context.newPage();
    const heading = page.getByRole('heading', { level: 1, name: 'Plot' });
    const note = page.getByText('This part of the page did not load');
    const again = page.getByRole('button', { name: 'Load the page again' });

    await signIn(page, inventAddress());
    await addBook(page, 'The Glass Harbour');
    // What the site is still sending would fail too, and take the tree along. A page tells only once that it is quiet.
    await page.reload({ waitUntil: 'networkidle' });
    await sql`alter table sections rename column icon to lost`.execute(database);
    await listSections(await openTree(page)).getByText('Plot').click();
    await expect(note).toBeVisible();
    await expect(heading).toBeVisible();
    await expectSoundScreen(page);
    await expect(listSections(await openTree(page))).toHaveCount(4);
    await page.keyboard.press('Escape');

    await sql`alter table sections rename column lost to icon`.execute(database);
    await again.click();
    await expect(note).toHaveCount(0);
    await expect(heading).toBeVisible();

    // Loaded anew, not even the tree is there.
    await sql`alter table sections rename column icon to lost`.execute(database);
    await page.reload();
    await expect(note).toBeVisible();
    await expectSoundScreen(page);
    await sql`alter table sections rename column lost to icon`.execute(database);
    await again.click();
    await expect(heading).toBeVisible();
    await context.close();
  });
});
