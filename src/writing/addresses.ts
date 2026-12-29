const ADDRESS: RegExp = /^(?:(?:https?|ftp):\/\/|www\.)[a-z\d-][^\s<]*/i;

// The words of a link or the name of a picture, which may hold brackets of their own, and the address with its title behind them.
// The address is ended by the first space, so that no search goes far.
const LINK: RegExp = /^!?\[(?:\\[\s\S]|[^[\]\\]|\[(?:\\[\s\S]|[^[\]\\])*\])*\]\((?:<[^\n<>]*>|(?:\\\S|[^\s\\()]|\((?:\\\S|[^\s\\()])*\))*)(?: {1,3}(?:"[^"\n]*"|'[^'\n]*'))?\)/;

// The longest name of an entity has thirty-one letters.
const ENTITY: RegExp = /&[a-z\d]{1,31};$/i;
const LONGEST_ENTITY: number = 33;

// What ends a sentence, a quotation or emphasis is not a part of the address before it.
const ENDS: string = '?!.,:;*_\'"~';

export function findLink(source: string): string | undefined {
  return LINK.exec(source)?.[0];
}

// The web address a text begins with, up to the signs that belong to the words around it.
export function findAddress(source: string): string | undefined {
  const found: string | undefined = ADDRESS.exec(source)?.[0];

  if (found === undefined)
    return undefined;

  let end: number = found.length;
  let unopened: number = count(found, ')') - count(found, '(');
  let last: string = found.charAt(end - 1);

  while (ENDS.includes(last) || (last === ')' && unopened > 0)) {
    if (last === ')')
      unopened -= 1;

    end -= last === ';' ? ENTITY.exec(found.slice(Math.max(0, end - LONGEST_ENTITY), end))?.[0].length ?? 1 : 1;
    last = found.charAt(end - 1);
  }

  return found.slice(0, end);
}

function count(words: string, sign: string): number {
  return words.split(sign).length - 1;
}
