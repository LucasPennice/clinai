const SUFFIX = 'OrThrow';

const FUNCTION_TYPES = new Set([
  'FunctionDeclaration',
  'FunctionExpression',
  'ArrowFunctionExpression'
]);

const getFunctionName = (node) => {
  if (node.type === 'FunctionDeclaration') return node.id?.name ?? null;

  const { parent } = node;

  if (parent.type === 'VariableDeclarator' && parent.id.type === 'Identifier') {
    return parent.id.name;
  }
  if (parent.type === 'Property' && parent.key.type === 'Identifier') return parent.key.name;

  return null;
};

export const orThrowNaming = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      missingSuffix: '"{{name}}" lanza con throw propio: el nombre debe terminar en OrThrow.',
      extraSuffix: '"{{name}}" termina en OrThrow pero no tiene un throw propio.'
    }
  },
  create(context) {
    const stack = [];

    const enter = (node) => {
      stack.push({ node, name: getFunctionName(node), hasThrow: false });
    };

    const exit = () => {
      const frame = stack.pop();

      if (!frame.name) return;

      const endsWithSuffix = frame.name.endsWith(SUFFIX);

      if (frame.hasThrow && !endsWithSuffix) {
        context.report({
          node: frame.node,
          messageId: 'missingSuffix',
          data: { name: frame.name }
        });
      }

      if (!frame.hasThrow && endsWithSuffix) {
        context.report({
          node: frame.node,
          messageId: 'extraSuffix',
          data: { name: frame.name }
        });
      }
    };

    const listeners = {
      ThrowStatement() {
        const owner = [...stack].reverse().find((frame) => frame.name);

        if (owner) owner.hasThrow = true;
      }
    };

    for (const type of FUNCTION_TYPES) {
      listeners[type] = enter;
      listeners[`${type}:exit`] = exit;
    }

    return listeners;
  }
};
