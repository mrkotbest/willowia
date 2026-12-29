'use client';

import { createContext, useContext } from 'react';

interface Place {
  query: string;
  // How far the list was scrolled, in pixels.
  scroll: number;
}

interface ListPlace {
  // What the list of this section was left with; the list of another section starts empty.
  recall(this: void, section: string): Place;
  keep(this: void, section: string, change: Partial<Place>): void;
}

// Keeps the place of the list beside a card above the pages, as each card is a page made anew.
export function createListPlace(): ListPlace {
  let held: { section: string; place: Place } | undefined;

  function recall(section: string): Place {
    return held?.section === section ? held.place : { query: '', scroll: 0 };
  }

  function keep(section: string, change: Partial<Place>): void {
    held = { section, place: { ...recall(section), ...change } };
  }

  return { recall, keep };
}

export const ListPlaceContext = createContext<ListPlace | undefined>(undefined);

export function useListPlace(): ListPlace {
  const place = useContext(ListPlaceContext);

  if (place === undefined)
    throw new Error('The list of cards stands only beside the pages of a book');

  return place;
}
