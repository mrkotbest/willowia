import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

// How far to each side of the pointer the branches are watched.
const AROUND: number = 100;

// How far aside a gust carries the end of a branch; the breeze alone carries it less than 80 pixels.
const ASIDE: number = 90;

// How long a gust takes to carry a branch.
const RISE: number = 400;

// Longer than the breeze needs to be seen.
const WHILE: number = 1500;

// Without a graphics card WebKit draws two frames a second, and a branch needs several to be carried.
const PATIENCE: number = 20_000;

test.describe('for whoever does not mind movement', function moving(): void {
  test.use({ reducedMotion: 'no-preference' });

  test('the willow sways a little by itself', async function run({ page, viewport }): Promise<void> {
    await page.goto('/');
    await untilGrown(page, (viewport?.width ?? 0) / 2);

    const before: string = await copyWillow(page);

    await expect.poll(function look(): Promise<string> {
      return copyWillow(page);
    }).not.toBe(before);
  });

  test('the willow gives way to the pointer', async function run({ page, viewport }): Promise<void> {
    const middle: number = (viewport?.width ?? 0) / 2;

    await page.goto('/');
    await untilGrown(page, middle);
    await holdLeaves(page);

    const hanging: number = await measureBranches(page, middle);

    await expect.poll(async function wave(): Promise<number> {
      await blow(page, middle, hanging * 0.75);
      await page.waitForTimeout(RISE);

      return measureDrift(hanging, await measureBranches(page, middle));
    }, { timeout: PATIENCE }).toBeGreaterThan(ASIDE);
  });
});

test('the willow stands still with reduced motion, also under the pointer', async function run({ page, viewport }): Promise<void> {
  const middle: number = (viewport?.width ?? 0) / 2;

  await page.goto('/');
  await untilGrown(page, middle);

  const before: string = await copyWillow(page);

  await page.mouse.move(middle - 100, 80);
  await page.waitForTimeout(50);
  await page.mouse.move(middle + 100, 80);
  await page.waitForTimeout(WHILE);

  expect(await copyWillow(page)).toBe(before);
});

async function untilGrown(page: Page, place: number): Promise<void> {
  await expect.poll(function look(): Promise<number> {
    return measureBranches(page, place);
  }).toBeGreaterThan(0);
}

// A torn leaf drifts down below the branches and would be taken for one of them, so chance tears none.
function holdLeaves(page: Page): Promise<void> {
  return page.evaluate(function hold(): void {
    Math.random = function draw(): number {
      return 0.5;
    };
  });
}

function copyWillow(page: Page): Promise<string> {
  return page.locator('canvas').evaluate(function copy(canvas: HTMLCanvasElement): string {
    return canvas.toDataURL();
  });
}

// Moves that reach a slow page one frame at a time are too far apart for a gust, so these come between two frames.
function blow(page: Page, middle: number, height: number): Promise<void> {
  return page.evaluate(function sweep([place, clientY]: [number, number]): void {
    for (let step: number = -3; step <= 3; step += 1) {
      const start: number = performance.now();

      window.dispatchEvent(new PointerEvent('pointermove', { clientX: place + step * 40, clientY }));

      while (performance.now() - start < 25) {
        // Waits here, because a timer would let a frame through.
      }
    }
  }, [middle, height] as [number, number]);
}

// A branch keeps its length, so what it lost in depth it was carried aside.
function measureDrift(hanging: number, reached: number): number {
  return Math.sqrt(Math.max(0, hanging ** 2 - reached ** 2));
}

// How low the branches around a place reach.
function measureBranches(page: Page, place: number): Promise<number> {
  return page.locator('canvas').evaluate(function measure(canvas: HTMLCanvasElement, [from, width]: [number, number]): number {
    const sharpness: number = canvas.width / canvas.clientWidth;
    const breadth: number = Math.round(width * sharpness);
    const image = canvas.getContext('2d')?.getImageData(Math.round(from * sharpness), 0, breadth, canvas.height);
    const last: number = Array.from(image?.data ?? []).findLastIndex(function isInk(value: number, index: number): boolean {
      return index % 4 === 3 && value > 0;
    });

    return Math.ceil((last + 1) / 4 / breadth / sharpness);
  }, [place - AROUND, AROUND * 2] as [number, number]);
}
