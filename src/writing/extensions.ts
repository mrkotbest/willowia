import { literal } from './literal.ts';
import { PlainCheckbox } from './plain-checkbox.ts';
import { Starter } from './starter.ts';

// A text holds paragraphs, bold, italic, two kinds of lists and breaks; whatever else it holds is read as the words it was typed in.
export function createExtensions() {
  return [
    Starter.configure({
      blockquote: false,
      code: false,
      codeBlock: false,
      gapcursor: false,
      heading: false,
      horizontalRule: false,
      link: false,
      strike: false,
      trailingNode: false,
      underline: false,
    }),
    PlainCheckbox,
    literal('heading', true),
    literal('blockquote', true),
    literal('code', true),
    literal('hr', true),
    literal('table', true),
    literal('rawHtml', true),
    literal('codespan', false),
    literal('del', false),
    literal('link', false),
  ];
}
