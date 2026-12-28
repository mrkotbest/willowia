'use client';

import { useReady } from '../../parts/use-ready.ts';
import { EventPoint } from './event-point.tsx';
import { EVENTS } from './story.ts';
import type { EventName, Texts } from './story.ts';

interface Properties {
  texts: Texts;
  current: EventName;
  onChoose: (event: EventName) => void;
}

// The events of the story as points on a line; the arrow keys go from one to the next.
export function EventLine({ texts, current, onChoose }: Properties) {
  const ready: boolean = useReady();

  return (
    <fieldset disabled={!ready}>
      <legend className="sr-only">{texts.event}</legend>
      <div className="flex">
        {EVENTS.map(function draw({ name }) {
          return <EventPoint key={name} event={name} name={texts.events[name]} chosen={name === current} onChoose={onChoose} />;
        })}
      </div>
    </fieldset>
  );
}
