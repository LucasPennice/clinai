const hasOnDelete = (node) => {
  const options = node.arguments[1];

  return (
    options?.type === 'ObjectExpression' &&
    options.properties.some((property) => property.key?.name === 'onDelete')
  );
};

export const requireOnDelete = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      missingOnDelete:
        '.references() sin onDelete: declarar el comportamiento de borrado ("cascade", "restrict", "no action"...).'
    }
  },
  create(context) {
    return {
      CallExpression(node) {
        const { callee } = node;

        if (callee.type !== 'MemberExpression' || callee.property.name !== 'references') return;
        if (hasOnDelete(node)) return;

        context.report({ node, messageId: 'missingOnDelete' });
      }
    };
  }
};
