import type { Page, Request } from '@playwright/test';

// Keeps some requests on their way until they are let go by the function it gives.
export async function holdBack(page: Page, isHeld: (request: Request) => boolean): Promise<() => void> {
  const { promise, resolve } = Promise.withResolvers<void>();

  await page.route('**/*', async function hold(route): Promise<void> {
    if (isHeld(route.request()))
      await promise;

    await route.continue();
  });

  return resolve;
}
