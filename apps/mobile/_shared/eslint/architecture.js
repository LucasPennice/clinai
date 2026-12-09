const clinai = require('@clinai/shared/eslint/plugin.cjs');

const viewsOf = (roots) =>
  roots.flatMap((root) => [`${root}/_Element/**/*.tsx`, `${root}/Public/**/*.tsx`]);

const BASE_IMPORT_PATTERNS = [
  {
    group: ['@/src/*', '@/src/**'],
    message: 'Use @mobile/* aliases instead of @/src/*.'
  },
  {
    group: ['@clinai/api/src/*', '@clinai/api/src/**'],
    message: 'Import from @clinai/api public exports only.'
  },
  {
    group: ['@clinai/utils/src/*', '@clinai/utils/src/**'],
    message: 'Import from @clinai/utils public exports only.'
  }
];

const RAW_CONTEXT = {
  name: 'react',
  importNames: ['createContext'],
  message:
    'Use `createScopedStore` or `createCompoundComponentContext`: they fail clearly outside their Provider.'
};

const NAVIGATION_HOOK = {
  group: ['@mobile/data/domain/navigation/useNavigation'],
  message:
    'A feature does not navigate to other screens. Declare a prop and let the page wire it to the destination’s public action.'
};

const restrictedImports = (...patterns) => [
  'error',
  { paths: [RAW_CONTEXT], patterns: [...BASE_IMPORT_PATTERNS, ...patterns] }
];

const EFFECT_IN_VIEW = [
  "ImportDeclaration[source.value='react'] > ImportSpecifier[imported.name=/^use(Layout)?Effect$/]",
  "CallExpression[callee.object.name='React'][callee.property.name=/^use(Layout)?Effect$/]"
].map((selector) => ({ selector, message: 'Move the effect to a named hook in `_Hooks/`.' }));

const TRY_STATEMENT = {
  selector: 'TryStatement',
  message: 'Use tryCatch / tryCatchSync from @clinai/utils instead of try/catch.'
};

const under =
  (dir) =>
  (...globs) =>
    dir === undefined ? [] : globs.map((glob) => (dir ? `${dir}/${glob}` : glob));

module.exports = ({ appDir, sharedDir }) => {
  const inApp = under(appDir);
  const inShared = under(sharedDir);
  const sourceFiles = [...inApp('**/*.{ts,tsx}'), ...inShared('**/*.{ts,tsx}')];
  const ownerRoots = [
    ...inApp('features/*', 'components/*'),
    ...inShared('components/*', 'infra/internal/*')
  ];
  const componentRoots = [...inApp('components/*'), ...inShared('components/*')];

  return [
    {
      files: sourceFiles,
      plugins: { clinai },
      rules: {
        'no-restricted-imports': restrictedImports(),
        'clinai/no-ref-suffix': 'error',
        'clinai/no-inline-promise-handlers': 'error',
        'clinai/no-render-calls': 'error',
        'clinai/no-null-components': 'error',
        'clinai/store-created-in-factory': 'error',
        'clinai/types-folder-shape': 'error',
        'clinai/no-comments': 'error'
      }
    },
    {
      files: inApp('data/api/**/*.{ts,tsx}'),
      plugins: { clinai },
      rules: { 'clinai/no-read-mutations': 'error' }
    },
    {
      files: inApp('data/api/*/**/*.{ts,tsx}'),
      plugins: { clinai },
      rules: { 'clinai/api-hooks-transport-only': 'error' }
    },
    {
      files: inShared('infra/external/**/*.{ts,tsx}'),
      rules: { 'no-restricted-syntax': ['error', TRY_STATEMENT] }
    },
    {
      files: inApp('features/**/*.{ts,tsx}', 'components/**/*.{ts,tsx}'),
      ignores: inApp('features/*/_Actions/**'),
      rules: { 'no-restricted-imports': restrictedImports(NAVIGATION_HOOK) }
    },
    {
      files: [
        ...ownerRoots.map((root) => `${root}/_Store/**/*.ts`),
        ...inApp('data/store/**/*.ts')
      ],
      plugins: { clinai },
      rules: { 'clinai/store-file-roles': 'error' }
    },
    {
      files: [...viewsOf(ownerRoots), ...inApp('pages/**/*.tsx')],
      rules: { 'no-restricted-syntax': ['error', ...EFFECT_IN_VIEW] }
    },
    {
      files: viewsOf(inApp('features/*')),
      plugins: { clinai },
      rules: { 'clinai/single-dispatch-per-handler': 'error' }
    },
    {
      files: viewsOf(componentRoots),
      plugins: { clinai },
      rules: { 'clinai/component-view-purity': 'error' }
    },
    {
      files: componentRoots.map((root) => `${root}/Public/*.tsx`),
      plugins: { clinai },
      rules: { 'clinai/no-hooks-in-assembled-component': 'error' }
    }
  ].filter(({ files }) => files.length > 0);
};
