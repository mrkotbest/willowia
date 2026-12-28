import type { Locator, Page } from '@playwright/test';

// How far around an element is looked, in pixels.
const MARGIN: number = 6;

interface Views {
  // The same place without the focus and with it.
  before: string;
  after: string;
  breadth: number;
}

// The share of the way around the upper half of an element where the focus stands out by 3 : 1 against its ground.
// The lower half is left out, because a tooltip may open under it.
export async function measureRing(page: Page, element: Locator): Promise<number> {
  await element.scrollIntoViewIfNeeded();
  // What is seen only while it has the focus has its size only then.
  await element.focus();

  const box = await element.boundingBox();

  if (box === null)
    return 0;

  const clip = { x: box.x - MARGIN, y: box.y - MARGIN, width: box.width + 2 * MARGIN, height: box.height / 2 + MARGIN };

  await page.evaluate(function leave(): void {
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur();
  });

  const before = await page.screenshot({ clip, animations: 'disabled' });

  await element.focus();

  const after = await page.screenshot({ clip, animations: 'disabled' });
  const seen: number = await page.evaluate(countSeen, { before: before.toString('base64'), after: after.toString('base64'), breadth: clip.width });

  return seen / await measureWay(element);
}

// The length of the upper half of its outline, round corners taken into account.
function measureWay(element: Locator): Promise<number> {
  return element.evaluate(function measure(shown: Element): number {
    const { width, height } = shown.getBoundingClientRect();
    const radius: number = Math.min(parseFloat(getComputedStyle(shown).borderTopLeftRadius), width / 2, height / 2);

    return width + height - (4 - Math.PI) * radius;
  });
}

async function countSeen({ before, after, breadth }: Views): Promise<number> {
  type Colour = [number, number, number];

  async function read(picture: string): Promise<ImageData> {
    const image = new Image();

    image.src = `data:image/png;base64,${picture}`;
    await image.decode();

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');

    canvas.width = image.width;
    canvas.height = image.height;

    if (context === null)
      throw new Error('A picture cannot be read here');

    context.drawImage(image, 0, 0);

    return context.getImageData(0, 0, image.width, image.height);
  }

  function colourAt({ data }: ImageData, index: number): Colour {
    return [data[index] ?? 0, data[index + 1] ?? 0, data[index + 2] ?? 0];
  }

  function shine(colour: Colour): number {
    const [red, green, blue] = colour.map(function straighten(value: number): number {
      const share: number = value / 255;

      return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
    }) as Colour;

    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  }

  function contrast(one: number, other: number): number {
    return (Math.max(one, other) + 0.05) / (Math.min(one, other) + 0.05);
  }

  const without = await read(before);
  const focused = await read(after);
  const sharpness: number = without.width / breadth;
  const edge: number[] = [];

  for (let column: number = 0; column < without.width; column += 1) {
    edge.push(shine(colourAt(without, column * 4)));
  }

  edge.sort(function ascend(one: number, other: number): number {
    return one - other;
  });

  const ground: number = edge[Math.floor(edge.length / 2)] ?? 0;
  let seen: number = 0;

  for (let index: number = 0; index < without.data.length; index += 4) {
    const now: number = shine(colourAt(focused, index));

    if (now !== shine(colourAt(without, index)) && contrast(now, ground) >= 3)
      seen += 1;
  }

  return seen / sharpness ** 2;
}
