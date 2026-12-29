import type { ReactNode } from 'react';
import { barLook, frameLook } from './look.ts';

interface Properties {
  children: ReactNode;
  // The tools under the words; where there are none yet, their room is kept empty.
  bar?: ReactNode;
}

// The frame a text stands in, the same for the editor, the plain field and the words shown while the editor is on its way.
export function TextFrame({ children, bar }: Properties) {
  return (
    <div className={frameLook}>
      <div className="relative flex flex-1 flex-col">{children}</div>
      {bar ?? <div aria-hidden="true" className={barLook} />}
    </div>
  );
}
