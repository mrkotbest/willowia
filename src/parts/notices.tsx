'use client';

import { Toast } from '@base-ui/react/toast';
import type { ReactNode } from 'react';
import { NoticeList } from './notice-list.tsx';
import { notices } from './notify.ts';

interface Properties {
  name: string;
  // The name of the cross.
  close: string;
  children: ReactNode;
}

// Short messages at the bottom of the window, over whatever page is open.
export function Notices({ name, close, children }: Properties) {
  return (
    <Toast.Provider toastManager={notices}>
      {children}
      <Toast.Portal>
        <Toast.Viewport aria-label={name} className="fixed inset-x-4 bottom-4 z-60 mx-auto max-w-sm outline-none sm:left-auto sm:w-full">
          <NoticeList close={close} />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}
