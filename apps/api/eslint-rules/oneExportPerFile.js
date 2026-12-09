import path from 'node:path';

const EXEMPT_FILE_NAMES = new Set(['types', 'constants', 'index']);

const getDeclaredNames = (declaration) => {
  if (!declaration) return [];
  if (declaration.type === 'VariableDeclaration') {
    return declaration.declarations.map((item) => item.id.name);
  }
  if (declaration.id) return [declaration.id.name];
  return [];
};

const isTypeOnlyDeclaration = (declaration) =>
  declaration &&
  (declaration.type === 'TSTypeAliasDeclaration' || declaration.type === 'TSInterfaceDeclaration');

export const oneExportPerFile = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      tooMany: 'Un archivo exporta una sola funcion; este exporta {{count}}.',
      nameMismatch: 'El export "{{exportName}}" debe llamarse igual que el archivo "{{fileName}}".'
    }
  },
  create(context) {
    const fileName = path.basename(context.filename, path.extname(context.filename));

    if (EXEMPT_FILE_NAMES.has(fileName)) return {};

    const exportedNames = [];

    return {
      ExportNamedDeclaration(node) {
        if (node.exportKind === 'type' || isTypeOnlyDeclaration(node.declaration)) return;

        const fromDeclaration = getDeclaredNames(node.declaration);
        const fromSpecifiers = node.specifiers.map((specifier) => specifier.exported.name);

        exportedNames.push(...fromDeclaration, ...fromSpecifiers);
      },
      ExportDefaultDeclaration() {
        exportedNames.push('default');
      },
      'Program:exit'(program) {
        if (exportedNames.length === 0) return;

        if (exportedNames.length > 1) {
          context.report({
            node: program,
            messageId: 'tooMany',
            data: { count: String(exportedNames.length) }
          });
          return;
        }

        const [exportName] = exportedNames;

        if (exportName !== fileName) {
          context.report({
            node: program,
            messageId: 'nameMismatch',
            data: { exportName, fileName }
          });
        }
      }
    };
  }
};
