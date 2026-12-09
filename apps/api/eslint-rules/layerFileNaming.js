const toPosix = (filename) => filename.split('\\').join('/');

const MODULE_SHARED_FILES = new Set(['index', 'types', 'constants']);
const MODULE_ROLES = { service: 'Service', checker: 'Checker', repository: 'Repository' };

const LAYER_FILES = [
  { folder: 'controllers', suffix: 'controller', exportSuffix: 'Controller' },
  { folder: 'routes', suffix: 'routes', exportSuffix: 'Routes' },
  { folder: 'jobs', suffix: 'job', exportSuffix: 'Job' }
];

const getExportedValueNames = (program) =>
  program.body
    .filter((node) => node.type === 'ExportNamedDeclaration' && node.exportKind !== 'type')
    .flatMap((node) => {
      const { declaration } = node;
      if (!declaration) return node.specifiers.map((specifier) => specifier.exported.name);
      if (declaration.type === 'VariableDeclaration') {
        return declaration.declarations.map((item) => item.id.name);
      }
      if (declaration.type === 'TSTypeAliasDeclaration') return [];
      if (declaration.type === 'TSInterfaceDeclaration') return [];
      return declaration.id ? [declaration.id.name] : [];
    });

const resolveLayerFile = (filename) => {
  for (const { folder, suffix, exportSuffix } of LAYER_FILES) {
    const match = filename.match(new RegExp(`/src/${folder}/([^/]+)\\.ts$`));
    if (!match) continue;
    const domain = match[1].match(new RegExp(`^([a-zA-Z0-9]+)\\.${suffix}$`))?.[1];
    if (!domain) return { badName: `${folder}/<dominio>.${suffix}.ts` };
    return { exportName: `${domain}${exportSuffix}` };
  }
  return undefined;
};

const resolveExpectation = (filename) => {
  const layerFile = resolveLayerFile(filename);
  if (layerFile) return layerFile;

  const moduleMatch = filename.match(/\/src\/modules\/([^/]+)\/([^/]+)\.ts$/);
  if (moduleMatch) {
    const [, moduleName, baseName] = moduleMatch;
    if (MODULE_SHARED_FILES.has(baseName)) return null;
    const role = baseName.startsWith(`${moduleName}.`)
      ? baseName.slice(moduleName.length + 1)
      : null;
    if (!role || !MODULE_ROLES[role]) {
      return {
        badName: `modules/${moduleName}/{index,types,constants,${moduleName}.service,${moduleName}.checker,${moduleName}.repository}.ts`
      };
    }
    return { exportName: `${moduleName}${MODULE_ROLES[role]}` };
  }

  if (filename.endsWith('.repository.ts')) {
    return {
      badName:
        'modules/<modulo>/<modulo>.repository.ts (un repository solo vive en la raiz de su modulo)'
    };
  }

  return null;
};

export const layerFileNaming = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      badName: 'Nombre o ubicacion invalida. Esperado: {{expected}}.',
      badExport: 'Este archivo exporta solo "{{expected}}" como valor; exporta: {{actual}}.'
    }
  },
  create(context) {
    const expectation = resolveExpectation(toPosix(context.filename));

    if (!expectation) return {};

    return {
      Program(program) {
        if (expectation.badName) {
          context.report({
            node: program,
            messageId: 'badName',
            data: { expected: expectation.badName }
          });
          return;
        }

        const exported = getExportedValueNames(program);

        if (exported.length === 1 && exported[0] === expectation.exportName) return;

        context.report({
          node: program,
          messageId: 'badExport',
          data: { expected: expectation.exportName, actual: exported.join(', ') || 'nada' }
        });
      }
    };
  }
};
