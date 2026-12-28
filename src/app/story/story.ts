import type { story } from '../../texts/en/story.ts';

export type Texts = typeof story;

export type Card = keyof Texts['cards'];

export type EventName = keyof Texts['events'];

export interface Link {
  from: Card;
  to: Card;
  words: keyof Texts['links'];
  // How far along the thread they lie, where they would meet other words in the middle.
  place?: number;
  mood: 'warm' | 'cold' | 'calm';
}

interface Point {
  x: number;
  y: number;
}

interface PlotEvent {
  name: EventName;
  links: Link[];
}

// The room the story is drawn in, in units of its own.
export const WIDTH: number = 560;
export const HEIGHT: number = 460;

export const PLACES: Record<Card, Point> = {
  anna: { x: 118, y: 108 },
  mark: { x: 440, y: 150 },
  olga: { x: 330, y: 372 },
  letter: { x: 96, y: 330 },
};

export const CARDS: Card[] = ['anna', 'mark', 'olga', 'letter'];

const MEETING: PlotEvent = {
  name: 'meeting',
  links: [
    { from: 'anna', to: 'mark', words: 'friends', mood: 'warm' },
    { from: 'mark', to: 'olga', words: 'siblings', mood: 'calm' },
  ],
};

const FIRE: PlotEvent = {
  name: 'fire',
  links: [
    { from: 'anna', to: 'mark', words: 'suspects', mood: 'cold' },
    { from: 'mark', to: 'olga', words: 'covers', mood: 'warm' },
    { from: 'olga', to: 'letter', words: 'hides', mood: 'cold' },
  ],
};

const TRIAL: PlotEvent = {
  name: 'trial',
  links: [
    { from: 'anna', to: 'mark', words: 'enemies', mood: 'cold' },
    { from: 'mark', to: 'olga', words: 'silent', place: 0.6, mood: 'cold' },
    { from: 'olga', to: 'anna', words: 'forgiveness', mood: 'warm' },
    { from: 'letter', to: 'anna', words: 'evidence', mood: 'calm' },
  ],
};

export const FIRST: PlotEvent = MEETING;

export const EVENTS: PlotEvent[] = [MEETING, FIRE, TRIAL];
