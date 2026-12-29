interface Listeners {
  // Calls the listener from now on; the returned function stops it.
  listen(this: void, listener: () => void): () => void;
  tell(this: void): void;
  count(this: void): number;
}

// Those who want to know when something outside of React has changed.
export function createListeners(): Listeners {
  const all = new Set<() => void>();

  return {
    listen: function listen(listener: () => void): () => void {
      all.add(listener);

      return function stop(): void {
        all.delete(listener);
      };
    },
    tell: function tell(): void {
      for (const listener of all) {
        listener();
      }
    },
    count: function count(): number {
      return all.size;
    },
  };
}
