'use client';

import { Toast } from '@base-ui/react/toast';
import { OctagonXIcon, XIcon } from 'lucide-react';
import { IconButton } from './icon-button.tsx';

export function NoticeList({ close }: { close: string }) {
  const { toasts } = Toast.useToastManager();

  return toasts.map(function draw(toast) {
    return (
      <Toast.Root key={toast.id} toast={toast} className="notice rounded-2xl border bg-popover text-popover-foreground shadow-lg outline-none select-none focus-visible:ring-2 focus-visible:ring-ring">
        <Toast.Content className="flex items-center gap-3 p-4">
          <OctagonXIcon aria-hidden="true" className="size-4 shrink-0 text-destructive" />
          <Toast.Title className="min-w-0 flex-1 text-sm font-medium" />
          <Toast.Close render={<IconButton icon={XIcon} name={close} size="smallIcon" />} />
        </Toast.Content>
      </Toast.Root>
    );
  });
}
