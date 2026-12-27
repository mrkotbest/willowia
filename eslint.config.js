import stylistic from '@stylistic/eslint-plugin';
import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import tseslint from 'typescript-eslint';
import local from './tools/eslint/index.ts';

// Function parameters never wrap.
const inline = { multiLine: { minItems: 1000 } };

const nonAscii = 'Identifier[name=/[^\\x00-\\x7F]/]';
const cyrillic = '[\\u0400-\\u04FF]';
const insideFunction = ':function VariableDeclaration[kind="const"] > VariableDeclarator';

const syntax = [
  { selector: nonAscii, message: 'Identifiers are written in English letters.' },
  {
    selector: 'ArrowFunctionExpression:not([params.length=0][body.type!="BlockStatement"]), :matches(CallExpression, NewExpression) > ArrowFunctionExpression.arguments, JSXExpressionContainer > ArrowFunctionExpression',
    message: 'Callbacks are named functions or function expressions; an arrow is only a one-line getter without parameters.',
  },
  { selector: `${insideFunction}[init.type="Literal"]`, message: 'Constants live at module level, not inside functions.' },
  { selector: `${insideFunction}[init.type="TemplateLiteral"][init.expressions.length=0]`, message: 'Constants live at module level, not inside functions.' },
  { selector: `${insideFunction}[init.type="UnaryExpression"][init.argument.type="Literal"]`, message: 'Constants live at module level, not inside functions.' },
  { selector: `${insideFunction}[init.type="ArrayExpression"][init.elements.length>0]:not(:has(ArrayExpression > :not(Literal)))`, message: 'Constants live at module level, not inside functions.' },
  { selector: 'CatchClause:not([param])', message: 'A caught error is always logged: name it and pass it to log.' },
  { selector: 'CatchClause:not(:has(CallExpression[callee.object.name="log"]))', message: 'A caught error is always logged, also when there is a fallback.' },
];

const russian = [
  { selector: `Literal[raw=/${cyrillic}/]`, message: 'Russian belongs in src/texts/ru, or in tests.' },
  { selector: `TemplateElement[value.raw=/${cyrillic}/]`, message: 'Russian belongs in src/texts/ru, or in tests.' },
  { selector: `JSXText[value=/${cyrillic}/]`, message: 'Russian belongs in src/texts/ru, or in tests.' },
];

export default defineConfig([
  globalIgnores(['.claude/', 'private/', '.next/', '.postgres/', '.playwright/', '.vercel/']),
  nextVitals,
  nextTypescript,
  {
    files: ['**/*.ts', '**/*.tsx'],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  stylistic.configs.customize({ indent: 2, quotes: 'single', semi: true, jsx: true, braceStyle: '1tbs', arrowParens: true }),
  {
    plugins: { local },
    rules: {
      '@stylistic/indent': ['error', 2],
      '@stylistic/semi': ['error', 'always'],
      '@stylistic/quotes': ['error', 'single', { avoidEscape: true }],
      '@stylistic/comma-dangle': ['error', 'always-multiline'],
      '@stylistic/comma-spacing': 'error',
      '@stylistic/nonblock-statement-body-position': ['error', 'below'],
      '@stylistic/max-statements-per-line': ['error', { max: 1 }],
      '@stylistic/padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: '*', next: 'return' },
        { blankLine: 'always', prev: '*', next: 'function' },
        { blankLine: 'always', prev: 'function', next: '*' },
        { blankLine: 'always', prev: '*', next: 'block-like' },
        { blankLine: 'always', prev: 'block-like', next: '*' },
      ],
      '@stylistic/lines-between-class-members': ['error', 'always'],
      '@stylistic/list-style': [
        'error',
        {
          overrides: {
            FunctionDeclaration: inline,
            FunctionExpression: inline,
            ArrowFunctionExpression: inline,
            TSDeclareFunction: inline,
            TSFunctionType: inline,
          },
        },
      ],
      'max-classes-per-file': ['error', 1],
      'one-var': ['error', 'never'],
      'no-multi-assign': 'error',
      'no-warning-comments': ['error', { terms: ['#region', '#endregion'], location: 'start' }],
      'react/no-multi-comp': ['error', { ignoreStateless: false }],
      '@typescript-eslint/member-ordering': [
        'error',
        { default: ['field', 'get', 'set', 'constructor', 'public-method', 'protected-method', 'private-method'] },
      ],
      '@typescript-eslint/no-unused-private-class-members': 'error',
      '@typescript-eslint/no-inferrable-types': 'off',
      'prefer-arrow-callback': 'off',
      'no-console': 'error',
      'no-restricted-syntax': ['error', ...syntax, ...russian],
      'local/braces': 'error',
      'local/comments': 'error',
    },
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: { 'local/explicit-types': 'error' },
  },
  {
    files: ['src/log.ts'],
    rules: { 'no-console': 'off' },
  },
  {
    files: ['src/texts/ru/**', '**/*.test.ts'],
    rules: { 'no-restricted-syntax': ['error', ...syntax] },
  },
]);
