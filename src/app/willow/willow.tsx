'use client';

import { useEffect, useRef } from 'react';
import { grow } from './grow.ts';

export function Willow() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(function start(): (() => void) | undefined {
    if (canvas.current === null)
      return undefined;

    return grow(canvas.current);
  }, []);

  // As high as the window ever gets: a phone hides its bars while one scrolls, and the willow would be planted anew.
  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 -z-10 h-lvh w-full text-(--twig)" />;
}
