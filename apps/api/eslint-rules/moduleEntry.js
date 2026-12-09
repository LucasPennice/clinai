const toPosix = (filename) => filename.split('\\').join('/');

const isTypeOnly = (node) =>
  node.exportKind === 'type' ||
  (node.specifiers.length > 0 &&
    node.specifiers.every((specifier) => specifier.exportKind === 'type'));

export const moduleEntry = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      onlyReexports: 'index.ts del modulo solo re-exporta; no declara nada.',
      noExportAll: 'index.ts no usa export *: nombrar el service, el checker y los tipos publicos.',
      privateFile:
        'index.ts solo expone ./{{moduleName}}.service.ts y ./{{moduleName}}.checker.ts como valores. Repository y helpers son privados.'
    }
  },
  create(context) {
    const moduleName = toPosix(context.filename).match(/\/src\/modules\/([^/]+)\/index\.ts$/)?.[1];

    if (!moduleName) return {};

    const publicSources = new Set([`./${moduleName}.service.ts`, `./${moduleName}.checker.ts`]);

    return {
      ExportAllDeclaration(node) {
        context.report({ node, messageId: 'noExportAll' });
      },
      ExportDefaultDeclaration(node) {
        context.report({ node, messageId: 'onlyReexports' });
      },
      ExportNamedDeclaration(node) {
        if (!node.source) {
          context.report({ node, messageId: 'onlyReexports' });
          return;
        }
        if (isTypeOnly(node)) return;
        if (publicSources.has(node.source.value)) return;

        context.report({ node, messageId: 'privateFile', data: { moduleName } });
      }
    };
  }
};
