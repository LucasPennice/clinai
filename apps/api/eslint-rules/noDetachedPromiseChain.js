const CHAIN_METHODS = new Set(['then', 'catch', 'finally']);

const isChainCall = (node) =>
  node.type === 'CallExpression' &&
  node.callee.type === 'MemberExpression' &&
  CHAIN_METHODS.has(node.callee.property.name);

export const noDetachedPromiseChain = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      detached:
        'Sin fire-and-forget: una cadena .then/.catch/.finally se espera con await o se devuelve. Lo que sigue despues de responder va a una cola.'
    }
  },
  create(context) {
    return {
      ExpressionStatement(node) {
        if (!isChainCall(node.expression)) return;

        context.report({ node, messageId: 'detached' });
      }
    };
  }
};
