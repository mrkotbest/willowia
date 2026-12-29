import { createListeners } from './listeners.ts';

const NAME: string = 'willowia';

const listeners = createListeners();

// One for the page: a channel never delivers to the object that posted, so this one keeps the window's own announcement from coming back.
let channel: BroadcastChannel | undefined;

// Tells the other windows that something was written.
export function announce(): void {
  open()?.postMessage('written');
  closeUnheard();
}

// Calls back whenever another window announces; the returned function stops it.
export function listenToWindows(listener: () => void): () => void {
  const stop = listeners.listen(listener);

  open();

  return function leave(): void {
    stop();
    closeUnheard();
  };
}

function open(): BroadcastChannel | undefined {
  if (channel === undefined && typeof BroadcastChannel !== 'undefined') {
    channel = new BroadcastChannel(NAME);
    channel.onmessage = listeners.tell;
  }

  return channel;
}

function closeUnheard(): void {
  if (listeners.count() > 0)
    return;

  channel?.close();
  channel = undefined;
}
