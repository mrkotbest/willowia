import { AxeBuilder } from '@axe-core/playwright';
import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

// The lowest windows in which every dialog has to fit.
export const LOW_WINDOWS = [
  { width: 374, height: 553 },
  { width: 740, height: 360 },
];

const FLOATING: string = '[data-base-ui-portal]';

// What every screen owes the author whatever it shows: it is accessible, and nothing sticks out sideways.
export async function expectSoundScreen(page: Page): Promise<void> {
  await untilAtRest(page);

  const report = await new AxeBuilder({ page }).disableRules('region').analyze();
  // A menu or a tooltip floats outside the landmarks, and belongs to what opened it.
  const landmarks = await new AxeBuilder({ page }).withRules('region').exclude(FLOATING).analyze();
  const overflow: number = await page.evaluate(function measure(): number {
    return document.documentElement.scrollWidth - document.documentElement.clientWidth;
  });

  expect([...report.violations, ...landmarks.violations]).toEqual([]);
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
