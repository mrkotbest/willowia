import { createRequire } from 'node:module';

export const NEXT: string = createRequire(import.meta.url).resolve('next/dist/bin/next');
