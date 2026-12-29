import type { Written } from '../../../writing/written.ts';
import { writingRoom } from './look.ts';
import { WrittenText } from './written-text.tsx';

interface Properties {
  body: string;
  written: Written | null;
}

// The words of a text with the room the editor gives them, shown until the editor is there.
export function PendingText({ body, written }: Properties) {
  return (
    <div className={writingRoom}>
      <WrittenText body={body} written={written} />
    </div>
  );
}
