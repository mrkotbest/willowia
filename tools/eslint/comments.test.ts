import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, it } from 'vitest';
import { comments } from './comments.ts';

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({ languageOptions: { parser: tseslint.parser } });

tester.run('comments', comments, {
  valid: [
    '// One line.\nstart();',
    '// The first line,\n// and the second.\nstart();',
    '// One.\nstart();\n// Two.\nstart();\n// Three.\nstart();',
    'start(); // One.\nstart(); // Two.\nstart(); // Three.',
    'enum Side {\n  // Towards the start of the book.\n  Left,\n  // Towards its end.\n  Right,\n}',
  ],
  invalid: [
    { code: '// One,\n// two,\n// three.\nstart();', errors: [{ messageId: 'long' }] },
    { code: '/*\n * One.\n */\nstart();', errors: [{ messageId: 'long' }] },
    { code: '// Needed for #14.\nstart();', errors: [{ messageId: 'history' }] },
    { code: '// Since 2026-01-31.\nstart();', errors: [{ messageId: 'history' }] },
    { code: '// Начало.\nstart();', errors: [{ messageId: 'language' }] },
    { code: 'enum Side {\n  // Towards the start of the book.\n  Left,\n  Right,\n}', errors: [{ messageId: 'value' }] },
  ],
});
