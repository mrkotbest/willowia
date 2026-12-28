import { AxeBuilder } from '@axe-core/playwright';
import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

// What every screen owes the author whatever it shows: it is accessible, and nothing sticks out sideways.
export async function expectSoundScreen(page: Page): Promise<void> {
  await untilAtRest(page);

  const report = await new AxeBuilder({ page }).analyze();
  const overflow: number = await page.evaluate(function measure(): number {
    return document.documentElement.scrollWidth - document.documentElement.clientWidth;
  });

  expect(report.violations).toEqual([]);
  expect(overflow).toBe(0);
}

// Until a page has its scripts its controls are disabled, and what fades in has neither its own colours nor its size.
export async function untilAtRest(page: Page): Promise<void> {
  await expect(page.locator('button:disabled, fieldset:disabled, [data-starting-style]')).toHaveCount(0);
  await page.waitForFunction(function isAtRest(): boolean {
    return document.getAnimations().every(function isOver(animation: Animation): boolean {
      return animation.playState === 'finished';
    });
  });
  // WebKit calls a transition finished before it has drawn the end of it.
  await page.evaluate(function draw(): Promise<number> {
    return new Promise<number>(function wait(resolve): void {
      requestAnimationFrame(resolve);
    });
  });
}
