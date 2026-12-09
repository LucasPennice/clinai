const WORKFLOW_SOURCE = /\/workflows\//;

const FUNCTION_TYPES = new Set(['ArrowFunctionExpression', 'FunctionExpression']);

const getCalleeName = (callee) => {
  if (callee.type === 'Identifier') return callee.name;
  if (callee.type === 'MemberExpression' && callee.object.type === 'Identifier') {
    return callee.object.name;
  }
  return null;
};

export const oneWorkflowPerHandler = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      count:
        'Cada handler de un controller o un job llama exactamente un workflow; "{{name}}" llama {{count}}.'
    }
  },
  create(context) {
    const workflowBindings = new Set();
    const handlers = [];

    const findHandler = (node) => {
      for (let current = node.parent; current; current = current.parent) {
        const handler = handlers.find((item) => item.node === current);
        if (handler) return handler;
      }
      return null;
    };

    return {
      ImportDeclaration(node) {
        if (!WORKFLOW_SOURCE.test(node.source.value)) return;

        for (const specifier of node.specifiers) workflowBindings.add(specifier.local.name);
      },
      'ExportNamedDeclaration > VariableDeclaration > VariableDeclarator > ObjectExpression > Property'(
        property
      ) {
        if (!FUNCTION_TYPES.has(property.value.type)) return;

        handlers.push({ node: property.value, name: property.key.name ?? '?', calls: 0 });
      },
      CallExpression(node) {
        const name = getCalleeName(node.callee);

        if (!name || !workflowBindings.has(name)) return;

        const handler = findHandler(node);

        if (handler) handler.calls += 1;
      },
      'Program:exit'() {
        for (const handler of handlers) {
          if (handler.calls === 1) continue;

          context.report({
            node: handler.node,
            messageId: 'count',
            data: { name: handler.name, count: String(handler.calls) }
          });
        }
      }
    };
  }
};
