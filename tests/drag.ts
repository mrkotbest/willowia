import type { Locator, Page } from '@playwright/test';

// Presses on one thing and carries it to a place on another, without letting it go. By default the place is the lower half.
export async function drag(page: Page, thing: Locator, place: Locator, shift: { x: number; y: number } = { x: 0, y: 10 }): Promise<void> {
  await thing.scrollIntoViewIfNeeded();
  await place.scrollIntoViewIfNeeded();

  const from = await findMiddle(thing);
  const to = await findMiddle(place);

  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x + shift.x, to.y + shift.y, { steps: 6 });
}

export async function findMiddle(place: Locator): Promise<{ x: number; y: number }> {
  return findPoint(place, 0.5, 0.5);
}

// A point of the place, given as the share of its width from the left and of its height from the top.
export async function findPoint(place: Locator, across: number, down: number): Promise<{ x: number; y: number }> {
  const box = await place.boundingBox();

  if (box === null)
    throw new Error('There is nothing to take hold of');

  return { x: box.x + box.width * across, y: box.y + box.height * down };
}

type Phase = 'touchStart' | 'touchMove' | 'touchEnd';

type Touch = (phase: Phase, points: { x: number; y: number }[]) => Promise<void>;

// The way to put a finger on the screen, which only Chromium lets a test do.
export async function takeFinger(page: Page): Promise<Touch> {
  const session = await page.context().newCDPSession(page);

  return async function touch(phase: Phase, points): Promise<void> {
    await session.send('Input.dispatchTouchEvent', { type: phase, touchPoints: points });
  };
}
