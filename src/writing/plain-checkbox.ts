import { Extension } from '@tiptap/core';

// The box of a task, ticked or not, is words like any others and stays in front of the words it was typed with.
export const PlainCheckbox = Extension.create({
  name: 'plainCheckbox',
  markdownTokenName: 'checkbox',
  parseMarkdown(token, helpers) {
    return helpers.createTextNode(token.raw ?? '');
  },
});
