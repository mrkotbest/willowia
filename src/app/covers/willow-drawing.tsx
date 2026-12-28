import { WILLOW } from './willow-shape.ts';

export function WillowDrawing({ leaves, moon }: { leaves: string; moon: string }) {
  return (
    <>
      <circle cx="214" cy="112" r="46" fill={moon} opacity=".92" />
      <path d={WILLOW.twigs} fill="none" stroke={leaves} strokeWidth="1.1" />
      <path d={WILLOW.leaves} fill={leaves} />
    </>
  );
}
