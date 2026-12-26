import type { Rule } from 'eslint';

interface Body {
  type: string;
  loc?: { start: { line: number }; end: { line: number } } | null;
}

export const braces: Rule.RuleModule = {
  meta: {
    type: 'layout',
    docs: { description: 'Loops always have braces; an if goes without only for a single-line body.' },
    schema: [],
    messages: {
      loop: 'The body of a loop needs braces.',
      branch: 'A branch of more than one line needs braces.',
    },
  },
  create(context) {
    function checkLoop(node: Rule.Node, body: Body): void {
      if (body.type !== 'BlockStatement') {
        context.report({ node, messageId: 'loop' });
      }
    }

    // Where a single line sits is the business of the formatter, only its length is checked here.
    function checkBranch(node: Rule.Node, body: Body): void {
      const isBlock: boolean = body.type === 'BlockStatement';
      const isOneLine: boolean = body.loc?.start.line === body.loc?.end.line;

      if (!isBlock && !isOneLine) {
        context.report({ node, messageId: 'branch' });
      }
    }

    return {
      ForStatement(node) {
        checkLoop(node, node.body);
      },
      ForInStatement(node) {
        checkLoop(node, node.body);
      },
      ForOfStatement(node) {
        checkLoop(node, node.body);
      },
      WhileStatement(node) {
        checkLoop(node, node.body);
      },
      DoWhileStatement(node) {
        checkLoop(node, node.body);
      },
      IfStatement(node) {
        checkBranch(node, node.consequent);

        // An else if is checked as a statement of its own.
        if (node.alternate && node.alternate.type !== 'IfStatement') {
          checkBranch(node, node.alternate);
        }
      },
    };
  },
};
