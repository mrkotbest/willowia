import type { ReactNode } from 'react';
import type { Drawing } from '../../books/drawings.ts';
import { GardenDrawing } from './garden-drawing.tsx';
import { LighthouseDrawing } from './lighthouse-drawing.tsx';
import { TramDrawing } from './tram-drawing.tsx';
import { WillowDrawing } from './willow-drawing.tsx';

interface Artwork {
  ground: string;
  ink: string;
  drawing: ReactNode;
}

function willow(light: string, dark: string, leaves: string, moon: string, ink: string): Artwork {
  return { ground: `linear-gradient(170deg, ${light}, ${dark} 68%)`, ink, drawing: <WillowDrawing leaves={leaves} moon={moon} /> };
}

// The colours of a cover are the same in both themes.
export const ARTWORKS: Record<Drawing, Artwork> = {
  willow: willow('#27524a', '#10271f', '#8fbda6', '#e9efd9', '#f1f5ee'),
  river: willow('#31457f', '#151d3c', '#94a8dc', '#f3dd94', '#f0f2fa'),
  berry: willow('#743452', '#331425', '#d199b3', '#f7dbe2', '#faf0f4'),
  amber: willow('#9a6a24', '#452c0e', '#e6bf7c', '#fbeac2', '#fdf6e6'),
  slate: willow('#4a555e', '#1f262b', '#a3b1bb', '#e6e9ea', '#f3f5f6'),
  salt: { ground: 'linear-gradient(180deg, #e6ebe7 0 46%, #bfd0d6 46%)', ink: '#17324a', drawing: <LighthouseDrawing /> },
  tram: { ground: 'linear-gradient(180deg, #3a2347, #1c1226)', ink: '#f8ead0', drawing: <TramDrawing /> },
  garden: { ground: '#dfa63f', ink: '#24361f', drawing: <GardenDrawing /> },
};
