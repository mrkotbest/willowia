import type { ReactNode } from 'react';
import type { Written } from '../../../writing/written.ts';

// A mark is shown by the element that says what it means; any mark but these two is no part of a text.
function marked(words: ReactNode, mark: string): ReactNode {
  if (mark === 'bold')
    return <strong>{words}</strong>;

  return mark === 'italic' ? <em>{words}</em> : words;
}

// One node of a text that was read, made into elements of the page; never into markup that was typed.
export function WrittenNode({ node }: { node: Written }) {
  if (node.type === 'text') {
    return (node.marks ?? []).reduce(function wrap(words: ReactNode, mark: { type: string }): ReactNode {
      return marked(words, mark.type);
    }, node.text);
  }

  if (node.type === 'hardBreak')
    return <br />;

  const children = (node.content ?? []).map(function show(child: Written, index: number) {
    return <WrittenNode key={index} node={child} />;
  });

  switch (node.type) {
    case 'paragraph':
      return node.content?.length ? <p>{children}</p> : null;
    case 'bulletList':
      return <ul>{children}</ul>;
    case 'orderedList':
      return <ol start={Number(node.attrs?.start ?? 1)}>{children}</ol>;
    case 'listItem':
      return <li>{children}</li>;
    default:
      return children;
  }
}
