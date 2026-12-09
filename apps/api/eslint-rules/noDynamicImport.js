export const noDynamicImport = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      dynamic:
        'Sin import() dinamico: no-restricted-imports y boundaries solo ven imports estaticos, asi que un import() se saltea los limites de capa y de I/O.'
    }
  },
  create(context) {
    return {
      ImportExpression(node) {
        context.report({ node, messageId: 'dynamic' });
      }
    };
  }
};
