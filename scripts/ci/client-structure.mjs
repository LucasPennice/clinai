import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const CLIENTS = [
  {
    shared: 'apps/mobile/_shared',
    app: 'apps/mobile/clinai/app',
    appRootEntries: ['root', 'pages', 'features', 'components', 'data', 'theme', 'routes.ts'],
    dataKinds: ['api', 'device', 'domain', 'navigation', 'screen', 'store', 'utils'],
    infraKinds: ['external', 'internal'],
    domainAlias: '@mobile/data/domain',
    pureDomainFolders: []
  }
];

const FEATURE_ENTRIES = [
  'Public',
  '_Actions',
  '_Store',
  '_Hooks',
  '_Utils',
  '_Constants',
  '_Types',
  '_Element'
];
const COMPONENT_ENTRIES = [
  'Public',
  '_Store',
  '_Hooks',
  '_Utils',
  '_Constants',
  '_Types',
  '_Element'
];
const STORE_FILES = ['store.ts', 'Provider.tsx', 'selectors.ts', 'reducers.ts', 'types.ts'];

const MESSAGES = {
  E1: 'This folder does not exist in an app. Everything belongs to a layer.',
  E2: 'A feature has `Public/` and private `_` folders. Nothing else goes at its root.',
  E3: (file) => `This store is missing \`${file}\`.`,
  E4: (kinds) => `\`data/\` only holds ${kinds.map((kind) => `\`${kind}/\``).join(', ')}.`,
  E5: 'Infra code lives in a named folder, never loose at this level.',
  E6: 'No file here knows ClinAI. Move it to `data/utils`, `data/device` or `data/screen`.'
};

const CLINAI_IMPORT =
  /from '(@mobile\/data\/(api|domain|store)\/[^']+|@clinai\/(api|domain)(\/[^']*)?)'/g;

const entriesOf = (dir) =>
  existsSync(dir) ? readdirSync(dir).filter((name) => !name.startsWith('.')) : [];

const childDirsOf = (dir) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
    : [];

const filesUnder = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? filesUnder(full) : [full];
  });

const looseFilesOf = (dir, rule, message) =>
  existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter((entry) => !entry.isDirectory() && !entry.name.startsWith('.'))
        .map((entry) => ({ rule, path: path.join(dir, entry.name), message }))
    : [];

const knowsClinai = (file, ownImportPrefix) =>
  [...readFileSync(file, 'utf8').matchAll(CLINAI_IMPORT)].some(
    ([, source]) => !source.startsWith(ownImportPrefix)
  );

const walkDirs = (dir) =>
  readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((entry) => {
      const full = path.join(dir, entry.name);
      return [full, ...walkDirs(full)];
    });

const checkRootEntries = (rootDir, allowed) =>
  entriesOf(rootDir)
    .filter((name) => !allowed.includes(name))
    .map((name) => ({ rule: 'E2', path: path.join(rootDir, name), message: MESSAGES.E2 }));

const ownersWith = (parent, allowed) =>
  childDirsOf(parent).flatMap((name) => checkRootEntries(path.join(parent, name), allowed));

const dataViolationsOf = ({ app, dataKinds }) => [
  ...entriesOf(`${app}/data`)
    .filter((name) => !dataKinds.includes(name))
    .map((name) => ({ rule: 'E4', path: `${app}/data/${name}`, message: MESSAGES.E4(dataKinds) }))
];

const infraViolationsOf = ({ shared, infraKinds }) => [
  ...entriesOf(`${shared}/infra`)
    .filter((name) => !infraKinds.includes(name))
    .map((name) => ({ rule: 'E5', path: `${shared}/infra/${name}`, message: MESSAGES.E5 })),
  ...infraKinds.flatMap((kind) => looseFilesOf(`${shared}/infra/${kind}`, 'E5', MESSAGES.E5))
];

const domainViolationsOf = ({ app, domainAlias, pureDomainFolders }) =>
  childDirsOf(`${app}/data/domain`)
    .filter(
      (name) =>
        !pureDomainFolders.includes(name) &&
        !filesUnder(`${app}/data/domain/${name}`).some((file) =>
          knowsClinai(file, `${domainAlias}/${name}/`)
        )
    )
    .map((name) => ({ rule: 'E6', path: `${app}/data/domain/${name}`, message: MESSAGES.E6 }));

const violationsOf = (client) => {
  const { shared, app, appRootEntries } = client;
  const appRootViolations = entriesOf(app)
    .filter((name) => !appRootEntries.includes(name))
    .map((name) => ({ rule: 'E1', path: path.join(app, name), message: MESSAGES.E1 }));

  const shapeViolations = [
    ...ownersWith(`${app}/features`, FEATURE_ENTRIES),
    ...ownersWith(`${shared}/infra/internal`, FEATURE_ENTRIES),
    ...ownersWith(`${app}/components`, COMPONENT_ENTRIES),
    ...ownersWith(`${shared}/components`, COMPONENT_ENTRIES)
  ];

  const storeViolations = [app, shared]
    .filter(existsSync)
    .flatMap(walkDirs)
    .filter((dir) => path.basename(dir) === '_Store')
    .flatMap((dir) =>
      STORE_FILES.filter((file) => !existsSync(path.join(dir, file))).map((file) => ({
        rule: 'E3',
        path: path.join(dir, file),
        message: MESSAGES.E3(file)
      }))
    );

  return [
    ...appRootViolations,
    ...shapeViolations,
    ...storeViolations,
    ...dataViolationsOf(client),
    ...infraViolationsOf(client),
    ...domainViolationsOf(client)
  ];
};

const violations = CLIENTS.flatMap(violationsOf);

violations.forEach((violation) =>
  console.error(`${violation.rule} ${violation.path}\n  ${violation.message}`)
);

if (violations.length > 0) process.exit(1);
