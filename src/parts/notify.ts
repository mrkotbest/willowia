import { Toast } from '@base-ui/react/toast';

export const notices = Toast.createToastManager();

export function warn(words: string): void {
  notices.add({ title: words, priority: 'high' });
}
