import { Toast } from '@base-ui/react/toast';

interface Action {
  name: string;
  run: () => void;
}

export const notices = Toast.createToastManager();

export function say(words: string): void {
  notices.add({ title: words, type: 'success' });
}

export function warn(words: string): void {
  notices.add({ title: words, type: 'error', priority: 'high' });
}

// The button runs the action once and takes the notice away with it.
export function offer(words: string, action: Action): void {
  const id: string = notices.add({
    title: words,
    actionProps: {
      children: action.name,
      onClick: function run(): void {
        notices.close(id);
        action.run();
      },
    },
  });
}
