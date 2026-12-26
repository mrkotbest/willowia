import type { Rule } from 'eslint';

type Comment = ReturnType<Rule.RuleContext['sourceCode']['getAllComments']>[number];

const LONGEST: number = 2;
const HISTORY: RegExp = /#\d+|\b\d{4}-\d{2}-\d{2}\b/;
const CYRILLIC: RegExp = /[\u0400-\u04FF]/;

export const comments: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: { description: 'Comments are short, in English and without history; every value of an enumeration has one.' },
    schema: [],
    messages: {
      long: 'A comment has two lines at most.',
      history: 'Ticket numbers and dates do not belong in a comment.',
      language: 'Comments are written in English.',
      value: 'A value of an enumeration needs a one-line comment above it.',
    },
  },
  create(context) {
    function check(comment: Comment): void {
      if (HISTORY.test(comment.value)) {
        context.report({ loc: comment.loc!, messageId: 'history' });
      }

      if (CYRILLIC.test(comment.value)) {
        context.report({ loc: comment.loc!, messageId: 'language' });
      }
    }

    return {
      Program() {
        let lines: number = 0;
        let previous: number = 0;

        for (const comment of context.sourceCode.getAllComments()) {
          const { start, end } = comment.loc!;

          check(comment);

          if (context.sourceCode.lines[start.line - 1]?.slice(0, start.column).trim() !== '') {
            continue;
          }

          lines = start.line === previous + 1 ? lines : 0;
          lines += end.line - start.line + 1;
          previous = end.line;

          if (lines > LONGEST) {
            context.report({ loc: comment.loc!, messageId: 'long' });
          }
        }
      },
      TSEnumMember(node: Rule.Node) {
        const above = context.sourceCode.getCommentsBefore(node).at(-1);

        if (above?.loc?.end.line !== node.loc!.start.line - 1) {
          context.report({ node, messageId: 'value' });
        }
      },
    };
  },
};
