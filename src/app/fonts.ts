import { Golos_Text, Onest, Source_Serif_4 } from 'next/font/google';

// Downloaded while the site is built and served from its own address.
const golos = Golos_Text({ subsets: ['latin', 'cyrillic'], variable: '--golos' });
// The two that are not in use from the start are fetched only once a text is set in them.
const onest = Onest({ preload: false, variable: '--onest' });
const source = Source_Serif_4({ preload: false, style: ['normal', 'italic'], variable: '--source' });

export const FONTS: string = `${golos.variable} ${onest.variable} ${source.variable}`;
