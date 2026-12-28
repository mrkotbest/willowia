const PLACE: RegExp = /\{(\w+)\}/g;

// Puts words into the places a text leaves for them. Texts travel to the browser, where a function could not follow.
export function fill(text: string, words: Record<string, string | number>): string {
  return text.replace(PLACE, function put(place: string, name: string): string {
    return String(words[name] ?? place);
  });
}
