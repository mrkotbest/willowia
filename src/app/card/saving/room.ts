// A browser holds 64 KB at once of the messages that outlive a page, whichever card they are from.
const ROOM: number = 60_000;

let taken: number = 0;

export function hasRoom(size: number): boolean {
  return taken + size <= ROOM;
}

// The returned function gives the room back once the message has been answered.
export function takeRoom(size: number): () => void {
  taken += size;

  return function giveBack(): void {
    taken -= size;
  };
}
