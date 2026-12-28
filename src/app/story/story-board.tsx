'use client';

import { useState } from 'react';
import { EventLine } from './event-line.tsx';
import { Face } from './face.tsx';
import { CARDS, EVENTS, FIRST, HEIGHT, PLACES, WIDTH } from './story.ts';
import type { Card, EventName, Link, Texts } from './story.ts';
import { drawThread } from './thread.ts';

const STROKES: Record<Link['mood'], string> = { warm: '#c98f2b', cold: '#b4688a', calm: '#5f9d80' };

// Shows what the site is for: the links between cards as they stand at each event.
export function StoryBoard({ texts }: { texts: Texts }) {
  const [current, choose] = useState<EventName>(FIRST.name);
  const { links } = EVENTS.find(function matches({ name }): boolean {
    return name === current;
  }) ?? FIRST;
  // Another event draws its threads anew, also between the same two cards.
  const threads = links.map(function prepare(link) {
    return { ...link, ...drawThread(link), key: `${current} ${link.from} ${link.to}` };
  });

  return (
    <div className="flex flex-col gap-8">
      <div className="relative aspect-56/46 w-full">
        <span className="moon absolute top-1/2 left-1/2 aspect-square h-[96%] -translate-1/2 rounded-full" />
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
          {threads.map(function draw({ key, path, mood }) {
            return <path key={key} d={path} pathLength="1" fill="none" stroke={STROKES[mood]} strokeWidth="2.5" strokeLinecap="round" className="thread" />;
          })}
        </svg>
        <ul>
          {CARDS.map(function draw(card: Card) {
            const { name, summary } = texts.cards[card];
            const { x, y } = PLACES[card];

            return (
              <li key={card} style={{ left: `${(x / WIDTH) * 100}%`, top: `${(y / HEIGHT) * 100}%` }} className="absolute flex w-32 -translate-x-1/2 -translate-y-7.75 flex-col items-center text-center">
                <span className="rounded-full bg-card p-0.75 shadow-md"><Face of={card} /></span>
                <span className="mt-0.75 rounded-lg bg-card px-2 py-0.5 shadow-sm">
                  <span className="block text-sm font-medium">{name}</span>
                  <span className="block text-xs text-muted-foreground max-sm:hidden">{summary}</span>
                </span>
              </li>
            );
          })}
        </ul>
        <ul>
          {threads.map(function draw({ key, from, to, words, left, top }) {
            return (
              <li key={key} style={{ left, top }} className="caption absolute -translate-1/2 rounded-full bg-card px-2.5 py-0.5 text-xs whitespace-nowrap shadow-sm max-sm:px-1.5 max-sm:text-[0.75rem]/4">
                <span className="sr-only">{`${texts.cards[from].name}, ${texts.cards[to].name}: `}</span>
                {texts.links[words]}
              </li>
            );
          })}
        </ul>
      </div>
      <EventLine texts={texts} current={current} onChoose={choose} />
    </div>
  );
}
