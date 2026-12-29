'use client';

import { Toast } from '@base-ui/react/toast';
import { CircleCheckIcon, OctagonXIcon, XIcon } from 'lucide-react';
import { Button } from './button.tsx';
import { IconButton } from './icon-button.tsx';

export function NoticeList({ close }: { close: string }) {
  const { toasts } = Toast.useToastManager();

  return toasts.map(function draw(toast) {
    return (
      <Toast.Root key={toast.id} toast={toast} className="notice rounded-2xl border bg-popover text-popover-foreground shadow-lg outline-none select-none focus-visible:ring-2 focus-visible:ring-ring">
        <Toast.Content className="flex items-center gap-3 p-4">
          {toast.type === 'error' && <OctagonXIcon aria-hidden="true" className="size-4 shrink-0 text-destructive" />}
          {toast.type === 'success' && <CircleCheckIcon aria-hidden="true" className="size-4 shrink-0 text-primary" />}
          <Toast.Title className="min-w-0 flex-1 text-sm font-medium" />
          <Toast.Action render={<Button kind="outline" size="small" />} />
          <Toast.Close render={<IconButton icon={XIcon} name={close} size="smallIcon" />} />
        </Toast.Content>
      </Toast.Root>
    );
  });
}
