// How near to the edge of a scrolling box the pointer makes it scroll, and the most it scrolls in a frame, in pixels.
const EDGE: number = 40;
const SWIFTEST: number = 16;

// Scrolls the box under the pointer when the pointer is near its upper or lower edge; tells whether it moved.
export function scrollBoxUnder(x: number, y: number): boolean {
  const box: HTMLElement | undefined = findScrollingBox(x, y);

  if (box === undefined)
    return false;

  const root: boolean = box === document.documentElement;
  const top: number = root ? 0 : box.getBoundingClientRect().top;
  const bottom: number = root ? innerHeight : box.getBoundingClientRect().bottom;
  const before: number = box.scrollTop;

  if (y < top + EDGE)
    box.scrollTop -= Math.ceil(SWIFTEST * Math.min(1, (top + EDGE - y) / EDGE));
  else if (y > bottom - EDGE)
    box.scrollTop += Math.ceil(SWIFTEST * Math.min(1, (y - bottom + EDGE) / EDGE));

  return box.scrollTop !== before;
}

function findScrollingBox(x: number, y: number): HTMLElement | undefined {
  let box: Element | null = document.elementFromPoint(x, y);

  while (box instanceof HTMLElement) {
    const scrolls: boolean = box.scrollHeight > box.clientHeight;
    const overflow: string = getComputedStyle(box).overflowY;

    if (box === document.documentElement)
      return scrolls ? box : undefined;

    if (scrolls && box !== document.body && (overflow === 'auto' || overflow === 'scroll'))
      return box;

    box = box.parentElement;
  }

  return undefined;
}
