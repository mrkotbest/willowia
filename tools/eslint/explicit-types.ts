import type { Rule } from 'eslint';
import ts from 'typescript';

// What the typescript-eslint parser puts on the source code when it has type information.
interface Services {
  program: ts.Program;
  getTypeAtLocation(node: object): ts.Type;
}

// The fields of a declared name or a parameter that matter here; nodes of the syntax tree fit.
interface Declared {
  type: string;
  name?: string;
  typeAnnotation?: unknown;
  left?: Declared;
  argument?: Declared;
  parameter?: Declared;
}

// The fields of an as expression that matter here.
interface Assertion {
  type: string;
  typeAnnotation?: { typeName?: { name?: string } };
}

const PRIMITIVE: ts.TypeFlags = ts.TypeFlags.StringLike | ts.TypeFlags.NumberLike | ts.TypeFlags.BooleanLike | ts.TypeFlags.BigIntLike | ts.TypeFlags.ESSymbolLike;
const NOTHING: ts.TypeFlags = ts.TypeFlags.Null | ts.TypeFlags.Undefined;

export const explicitTypes: Rule.RuleModule = {
  meta: {
    type: 'suggestion',
    docs: { description: 'A variable or parameter holding a primitive, or an array of primitives, states its type.' },
    schema: [],
    messages: {
      missing: 'The type of "{{name}}" is {{type}}: state it.',
    },
  },
  create(context) {
    const services = requireServices(context.sourceCode.parserServices);
    const checker = services.program.getTypeChecker();

    function isPrimitive(type: ts.Type): boolean {
      if (type.isUnion()) {
        return type.types.some(isPrimitive) && type.types.every(isPrimitiveOrNothing);
      }

      return (type.flags & PRIMITIVE) !== 0;
    }

    function isPrimitiveOrNothing(type: ts.Type): boolean {
      return isPrimitive(type) || (type.flags & NOTHING) !== 0;
    }

    function isPrimitiveOrArray(type: ts.Type): boolean {
      if (type.isUnion()) {
        return type.types.some(isPrimitiveOrArray) && type.types.every(isPrimitiveOrArrayOrNothing);
      }

      if (checker.isArrayType(type)) {
        const [element] = checker.getTypeArguments(type as ts.TypeReference);

        return element !== undefined && isPrimitive(element);
      }

      return isPrimitive(type);
    }

    function isPrimitiveOrArrayOrNothing(type: ts.Type): boolean {
      return isPrimitiveOrArray(type) || (type.flags & NOTHING) !== 0;
    }

    function check(node: Rule.Node, declared: Declared, stated: boolean): void {
      if (declared.type !== 'Identifier' || stated) {
        return;
      }

      const type = services.getTypeAtLocation(declared);

      if (isPrimitiveOrArray(type)) {
        context.report({
          node,
          messageId: 'missing',
          data: { name: declared.name ?? '', type: checker.typeToString(checker.getBaseTypeOfLiteralType(type)) },
        });
      }
    }

    function checkParameter(node: Rule.Node, parameter: Declared): void {
      if (parameter.type === 'AssignmentPattern' && parameter.left) {
        checkParameter(node, parameter.left);
      } else if (parameter.type === 'RestElement' && parameter.argument) {
        // The annotation of a rest parameter sits on the rest element, not on the name inside it.
        check(node, parameter.argument, Boolean(parameter.typeAnnotation));
      } else if (parameter.type === 'TSParameterProperty' && parameter.parameter) {
        checkParameter(node, parameter.parameter);
      } else {
        check(node, parameter, Boolean(parameter.typeAnnotation));
      }
    }

    function checkFunction(node: Rule.Node & { params: Declared[] }): void {
      for (const parameter of node.params) {
        checkParameter(node, parameter);
      }
    }

    return {
      VariableDeclarator(node) {
        // The variable of a for-in or for-of cannot carry an annotation.
        const loop = node.parent.parent;

        if (loop?.type === 'ForOfStatement' || loop?.type === 'ForInStatement') {
          return;
        }

        const declared: Declared = node.id;

        check(node, declared, Boolean(declared.typeAnnotation) || isConstAssertion(node.init));
      },
      FunctionDeclaration: checkFunction,
      FunctionExpression: checkFunction,
      ArrowFunctionExpression: checkFunction,
    };
  },
};

// A constant pinned with as const states its type already, and an annotation there is what prefer-as-const forbids.
function isConstAssertion(initialiser: Assertion | null | undefined): boolean {
  return initialiser?.type === 'TSAsExpression' && initialiser.typeAnnotation?.typeName?.name === 'const';
}

function requireServices(candidate: unknown): Services {
  if (!hasTypes(candidate)) {
    throw new Error('explicit-types needs type information: use the typescript-eslint parser with a project service');
  }

  return candidate;
}

function hasTypes(services: unknown): services is Services {
  return typeof services === 'object' && services !== null && 'program' in services && services.program !== null && 'getTypeAtLocation' in services;
}
