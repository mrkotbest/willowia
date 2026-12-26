import { resolve } from 'node:path';
import { RuleTester } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, it, vi } from 'vitest';
import { explicitTypes } from './explicit-types.ts';

// The first sample starts the TypeScript project service, which takes seconds.
vi.setConfig({ testTimeout: 60_000 });

RuleTester.describe = describe;
RuleTester.it = it;

// The rule reads types, so the samples are parsed as one file of the project.
const filename: string = 'tools/eslint/sample.ts';
const tester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: {
      projectService: { allowDefaultProject: [filename] },
      tsconfigRootDir: resolve(import.meta.dirname, '..', '..'),
    },
  },
});

function valid(code: string) {
  return { code, filename };
}

function invalid(code: string, type: string) {
  return { code, filename, errors: [{ messageId: 'missing' as const, data: { name: 'value', type } }] };
}

tester.run('explicit-types', explicitTypes, {
  valid: [
    valid('const value: number = 1;'),
    valid('let value: string = "a";'),
    valid('const value: boolean[] = [true];'),
    valid('declare function read(): string | undefined;\nconst value: string | undefined = read();'),
    valid('function use(value: number, flag?: boolean, ...rest: string[]) {}'),
    valid('const value = { size: 1 };'),
    valid('const value = [{ size: 1 }];'),
    valid('const value = new Map<string, number>();'),
    valid('const value = "a" as const;'),
    valid('const value = /x/;'),
    valid('declare function use(value: number): void;\nfor (const value of [1, 2]) {\n  use(value);\n}'),
    valid('declare function use(value: number): void;\nfor (const value in { a: 1 }) {\n  use(value.length);\n}'),
    valid('const { value } = { value: 1 };'),
    valid('const [value] = [1, 2];'),
    valid('class Box {\n  constructor(private readonly value: number) {}\n}'),
  ],
  invalid: [
    invalid('const value = 1;', 'number'),
    invalid('let value = "a";', 'string'),
    invalid('const value = true;', 'boolean'),
    invalid('const value = [true];', 'boolean[]'),
    invalid('declare function read(): string | undefined;\nconst value = read();', 'string | undefined'),
    invalid('declare function read(): string[] | undefined;\nconst value = read();', 'string[] | undefined'),
    invalid('for (let value = 0; value < 3; value++) {}', 'number'),
    invalid('function use(value = 1) {}', 'number'),
    invalid('[1].map(function (value) { return value; });', 'number'),
    invalid('class Box {\n  constructor(private readonly value = 1) {}\n}', 'number'),
  ],
});
