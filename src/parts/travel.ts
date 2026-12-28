// Makes a change of the page seen as a movement: whatever has a transition name goes from its old place to the new one.
export function travel(change: () => void): void {
  // Not every browser that is still in use can do it.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('startViewTransition' in document))
    change();
  else
    document.startViewTransition(change);
}
