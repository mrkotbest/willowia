import { RuleTester } from 'eslint';
import { describe, it } from 'vitest';
import { braces } from './braces.ts';

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester();

tester.run('braces', braces, {
  valid: [
    'for (const item of items) {\n  use(item);\n}',
    'for (const key in object) {\n  use(key);\n}',
    'for (;;) {\n  break;\n}',
    'while (running) {\n  step();\n}',
    'do {\n  step();\n} while (running);',
    'if (ready) {\n  start();\n}',
    'if (ready)\n  start();',
    'if (ready) {\n  start();\n} else {\n  wait();\n}',
    'if (ready)\n  start();\nelse\n  wait();',
    'if (ready) {\n  start();\n} else if (late) {\n  wait();\n}',
  ],
  invalid: [
    { code: 'if (ready)\n  if (late) {\n    start();\n  }', errors: [{ messageId: 'branch' }] },
    { code: 'for (;;) step();', errors: [{ messageId: 'loop' }] },
    { code: 'for (const item of items) use(item);', errors: [{ messageId: 'loop' }] },
    { code: 'for (const key in object) use(key);', errors: [{ messageId: 'loop' }] },
    { code: 'while (running) step();', errors: [{ messageId: 'loop' }] },
    { code: 'while (running)\n  step();', errors: [{ messageId: 'loop' }] },
    { code: 'do step(); while (running);', errors: [{ messageId: 'loop' }] },
    { code: 'if (ready)\n  start(\n    1,\n  );', errors: [{ messageId: 'branch' }] },
    { code: 'if (ready) {\n  start();\n} else\n  wait(\n    1,\n  );', errors: [{ messageId: 'branch' }] },
  ],
});
