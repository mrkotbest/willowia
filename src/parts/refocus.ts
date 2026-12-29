// How long a page needs to settle after a change of its own, in milliseconds: a menu that closes holds the focus for a moment.
const SETTLING: number = 350;

// How long another page may take to come.
const ARRIVING: number = 10_000;

type Find = () => HTMLElement | null | undefined;

// For an item of a list that is about to go: the focus goes to the same control of the next item, else of the one before it,
// else to what is given for a list that is empty then.
export function refocusBeside(item: Element | null | undefined, control: string, otherwise?: Find): void {
  const beside = item?.nextElementSibling ?? item?.previousElementSibling;

  refocus(function find() {
    return beside?.querySelector<HTMLElement>(control) ?? otherwise?.();
  });
}

// For a page that is being left because what it showed is gone: the focus goes to something on the page that comes in its place.
export function refocusAt(address: string, find: Find): void {
  wait(function look() {
    return window.location.pathname === address ? find() : undefined;
  }, performance.now() + ARRIVING);
}

// Gives the focus a new place when what held it is gone. What to focus is looked up once the page is drawn anew.
export function refocus(find: Find): void {
  wait(find, performance.now() + SETTLING);
}

function wait(find: Find, end: number): void {
  requestAnimationFrame(function look(now: number): void {
    const target = isLost() ? find() : undefined;

    if (target?.isConnected)
      target.focus();
    else if (now < end)
      wait(find, end);
  });
}

// On the page itself, or on the frame of a window, which takes the focus when the control inside it is gone.
function isLost(): boolean {
  const { activeElement } = document;

  return activeElement === null || activeElement === document.body || activeElement.getAttribute('tabindex') === '-1';
}
