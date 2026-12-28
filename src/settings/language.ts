export const LANGUAGES = ['ru', 'en'] as const;

export type Language = (typeof LANGUAGES)[number];

const FALLBACK: Language = 'en';

export function isLanguage(value: unknown): value is Language {
  return LANGUAGES.some(function matches(language: Language): boolean {
    return language === value;
  });
}

// The browser lists what its owner reads, each with a weight from 0 to 1 that is left out when it is 1.
export function preferredLanguage(accepted: string): Language {
  let best: Language = FALLBACK;
  let highest: number = 0;

  for (const entry of accepted.split(',')) {
    const [tag = '', ...parameters] = entry.trim().toLowerCase().split(';');
    const language: string | undefined = tag.split('-')[0];
    const weight: number = readWeight(parameters);

    if (isLanguage(language) && weight > highest) {
      best = language;
      highest = weight;
    }
  }

  return best;
}

function readWeight(parameters: string[]): number {
  for (const parameter of parameters) {
    const [name, value] = parameter.trim().split('=');

    if (name === 'q')
      return Number(value);
  }

  return 1;
}
