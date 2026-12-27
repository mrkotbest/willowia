import { AxeBuilder } from '@axe-core/playwright';
import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

// What every screen owes the author whatever it shows: it is accessible, and nothing sticks out sideways.
export async function expectSoundScreen(page: Page): Promise<void> {
  // Contrast is not checked on what is disabled, and lists are until the page has its scripts.
  await expect(page.locator('select:disabled')).toHaveCount(0);

  const report = await new AxeBuilder({ page }).analyze();
  const overflow: number = await page.evaluate(function measure(): number {
    return document.documentElement.scrollWidth - document.documentElement.clientWidth;
  });

  expect(report.violations).toEqual([]);
  expect(overflow).toBe(0);
}
