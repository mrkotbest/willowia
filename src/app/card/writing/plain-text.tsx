import { prose } from './look.ts';

// A text that cannot be shown as it was written is shown as the words it holds, on the lines they were written in.
export function PlainText({ body }: { body: string }) {
  return <div className={prose}>{body}</div>;
}
