'use client';

import { Trash2Icon } from 'lucide-react';
import { Button } from '../../parts/button.tsx';
import { Hint } from '../../parts/hint.tsx';

interface Properties {
  name: string;
  // Why the thing cannot be deleted; the button is off then.
  refusal?: string;
  onDelete: () => void;
}

// Stands last in a pane, apart from what is set above it.
export function DeleteRow({ name, refusal, onDelete }: Properties) {
  return (
    <div className="mt-4 flex items-center gap-1">
      <Button kind="destructive" disabled={refusal !== undefined} onClick={onDelete}>
        <Trash2Icon />
        {name}
      </Button>
      {refusal !== undefined && <Hint words={refusal} />}
    </div>
  );
}
