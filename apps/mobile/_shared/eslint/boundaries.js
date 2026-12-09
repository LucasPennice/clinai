const path = require('node:path');
const boundaries = require('eslint-plugin-boundaries');

const REPO_ROOT = path.resolve(__dirname, '../../../..');
const SHARED = path.relative(REPO_ROOT, path.resolve(__dirname, '..'));

const element = (type, pattern, capture) => ({
  type,
  partialMatch: false,
  pattern,
  ...(capture ? { capture: [capture] } : {})
});

const appElements = (appDir) => {
  const app = `${appDir}/app`;

  return [
    element('root', `${app}/root`),
    element('page', `${app}/pages`),
    element('feature', `${app}/features/*`, 'ownerName'),
    element('appComponent', `${app}/components/*`, 'ownerName'),
    element('data', `${app}/data/*`, 'dataKind'),
    element('appTheme', `${app}/theme`),
    element('appAssets', `${appDir}/assets`)
  ];
};

const SHARED_ELEMENTS = [
  element('infraInternal', `${SHARED}/infra/internal/*`, 'ownerName'),
  element('sharedComponent', `${SHARED}/components/*`, 'ownerName'),
  element('sharedTheme', `${SHARED}/theme`),
  element('infraExternal', `${SHARED}/infra/external/*`, 'externalName'),
  element('appsShared', 'apps/_shared'),
  element('package', 'packages/*', 'packageName')
];

const appFiles = (appDir) => [
  { category: 'routes', pattern: `${appDir}/app/routes.ts` },
  { category: 'appVersion', pattern: `${appDir}/currentAppVersion.ts` }
];

const APP_LAYERS = ['root', 'page', 'feature', 'appComponent', 'data', 'appTheme'];
const PLATFORM_SHARED = ['infraInternal', 'sharedComponent', 'sharedTheme', 'infraExternal'];
const OWNERS = ['feature', 'appComponent', 'infraInternal', 'sharedComponent'];
const ARBITRARY_EXTERNALS = ['root', 'infraExternal', 'sharedComponent'];

const EVERYWHERE_EXTERNALS = [
  'react',
  'react-native',
  'react-native-reanimated',
  'react-native-worklets',
  'react-native-gesture-handler',
  'react-native-unistyles'
];
const STATE_EXTERNALS = [
  'zustand',
  '@tanstack/react-query',
  '@tanstack/react-query-persist-client',
  '@tanstack/query-async-storage-persister'
];
const REDUX_EXTERNALS = ['@reduxjs/toolkit', 'react-redux'];
const VALIDATION_EXTERNALS = ['zod'];
const NAVIGATION_EXTERNALS = ['@react-navigation/*'];

const isElement = (...types) => ({ element: { types: { anyOf: types } } });
const isFile = (...categories) => ({ file: { categories: { anyOf: categories } } });
const isPublicOf = (...types) => ({
  element: { types: { anyOf: types }, fileInternalPath: 'Public/**' }
});
const isPrivateOf = (...types) => ({
  element: { types: { anyOf: types }, fileInternalPath: '!Public/**' }
});
const isFolderOf = (folder, ...types) => ({
  element: { types: { anyOf: types }, fileInternalPath: `${folder}/**` }
});
const isExternal = (...sources) => ({ module: { origin: 'external', source: sources } });
const isAnyExternal = { module: { origin: 'external' } };
const isSameElement = { dependency: { relationship: { to: 'internal' } } };
const isDataKind = (dataKind) => ({ element: { types: 'data', captured: { dataKind } } });
const isInfraExternal = (externalName) => ({
  element: { types: 'infraExternal', captured: { externalName } }
});
const isQueryCacheFolder = {
  element: { types: 'data', captured: { dataKind: 'api' }, fileInternalPath: 'query/**' }
};

const CLINAI_DATA = [
  isDataKind('api'),
  isDataKind('domain'),
  isDataKind('store'),
  isExternal('@clinai/api', '@clinai/domain'),
  { element: { types: 'package', captured: { packageName: '{api,domain}' } } }
];

const APP_CODE = [isElement(...APP_LAYERS, 'appAssets'), isFile('routes', 'appVersion')];

const notAllowedMessage =
  'Dependencies only point down: root → pages → features → components → data → _shared → apps/_shared → packages.';

const POLICIES = [
  {
    disallow: { to: isAnyExternal },
    message: 'Use this library through `infra/external`. Add the missing function there.'
  },
  {
    disallow: { to: isExternal(...STATE_EXTERNALS) },
    message: 'Read data through `data/` hooks.'
  },
  {
    disallow: { to: isExternal(...NAVIGATION_EXTERNALS) },
    message:
      'A feature does not navigate to other screens. Declare a prop and let the page wire it to the destination’s public action.'
  },
  {
    from: isElement(...PLATFORM_SHARED, 'appsShared'),
    disallow: { to: APP_CODE },
    message: 'Shared code does not know who uses it. Move this down to `_shared`.'
  },
  {
    from: isElement('appsShared'),
    disallow: { to: isElement(...PLATFORM_SHARED) },
    message: 'Shared code does not know who uses it. Move this down to `_shared`.'
  },
  {
    from: isElement('infraInternal', 'infraExternal'),
    disallow: { to: APP_CODE },
    message: '`infra` knows nothing about the business.'
  },
  {
    disallow: { to: isPrivateOf(...OWNERS) },
    message: 'Only `Public/` is importable from outside. Expose what you need in `Public/`.'
  },
  {
    from: isElement('feature'),
    disallow: { to: isElement('feature') },
    message: 'A feature does not know other features. Declare a prop and let the page wire it.'
  },
  {
    disallow: { to: isElement('infraExternal') },
    message: 'A feature does not talk to external libraries: use `data/` or `infra/internal`.'
  },
  {
    disallow: { to: isFile('routes') },
    message:
      'A feature does not navigate to other screens. Declare a prop and let the page wire it to the destination’s public action.'
  },
  {
    disallow: { to: isElement('appTheme') },
    message: 'Read the theme with `StyleSheet.create((theme) => …)`.'
  },

  { allow: { to: isExternal(...EVERYWHERE_EXTERNALS) } },
  { allow: { to: [isElement('package', 'appsShared'), isExternal('@clinai/*')] } },
  { allow: isSameElement },
  { from: isElement(...ARBITRARY_EXTERNALS), allow: { to: isAnyExternal } },
  {
    from: [isElement('data', 'appsShared'), isFolderOf('_Store', ...OWNERS)],
    allow: { to: isExternal(...STATE_EXTERNALS) }
  },
  {
    from: isElement('data'),
    allow: { to: isExternal(...REDUX_EXTERNALS, ...VALIDATION_EXTERNALS) }
  },
  {
    from: [
      isElement('root', 'page', 'infraExternal'),
      isDataKind('navigation'),
      isFolderOf('_Actions', 'feature')
    ],
    allow: { to: isExternal(...NAVIGATION_EXTERNALS) }
  },
  {
    from: [isElement('root', 'page'), isDataKind('navigation'), isFolderOf('_Actions', 'feature')],
    allow: { to: isFile('routes') }
  },
  {
    from: isElement('root'),
    allow: {
      to: [
        isElement('page', 'data', 'appTheme', 'appAssets', 'sharedTheme', 'infraExternal'),
        isPublicOf(...OWNERS)
      ]
    }
  },
  {
    from: isElement('page'),
    allow: { to: [isElement('data', 'appAssets', 'sharedTheme'), isPublicOf(...OWNERS)] }
  },
  {
    from: isElement('feature'),
    allow: {
      to: [
        isElement('data', 'appAssets', 'sharedTheme'),
        isPublicOf('appComponent', 'infraInternal', 'sharedComponent')
      ]
    }
  },
  {
    from: isElement('appComponent'),
    allow: {
      to: [
        isElement('data', 'appAssets', 'sharedTheme'),
        isPublicOf('appComponent', 'infraInternal', 'sharedComponent')
      ]
    }
  },
  {
    from: isElement('data'),
    allow: {
      to: [
        isElement('data', 'appAssets', 'infraExternal', 'sharedTheme'),
        isFile('appVersion'),
        isPublicOf('infraInternal')
      ]
    }
  },
  { from: isElement('appTheme'), allow: { to: isElement('sharedTheme', 'appAssets') } },
  {
    from: isElement('infraInternal'),
    allow: {
      to: [
        isElement('infraExternal', 'sharedTheme'),
        isPublicOf('infraInternal', 'sharedComponent')
      ]
    }
  },
  {
    from: isElement('sharedComponent'),
    allow: { to: [isElement('infraExternal', 'sharedTheme'), isPublicOf('sharedComponent')] }
  },
  { from: isElement('infraExternal'), allow: { to: isElement('infraExternal') } },

  {
    from: isFolderOf('Public', ...OWNERS),
    disallow: { to: isFolderOf('_Store', ...OWNERS), ...isSameElement },
    message: 'Public code does not write the store directly: go through an action in `_Actions/`.'
  },
  {
    disallow: { to: isDataKind('navigation') },
    message:
      'A feature does not navigate to other screens. Declare a prop and let the page wire it to the destination’s public action.'
  },
  {
    from: [isElement('root', 'page'), isDataKind('navigation'), isFolderOf('_Actions', 'feature')],
    allow: { to: isDataKind('navigation') }
  },
  {
    disallow: { to: isInfraExternal('secureStorage') },
    message: 'Persist by marking the Redux field or the persisted query, not by hand.'
  },
  {
    from: [isDataKind('store'), isQueryCacheFolder, isElement('infraInternal', 'infraExternal')],
    allow: { to: isInfraExternal('secureStorage') }
  },
  {
    from: isDataKind('utils'),
    disallow: { to: [...CLINAI_DATA, isElement('infraExternal', 'infraInternal')] },
    message:
      '`data/utils` knows nothing about ClinAI or the device. Move this to `data/domain` or `data/device`.'
  },
  {
    from: isDataKind('device'),
    disallow: { to: CLINAI_DATA },
    message:
      '`data/device` wraps a device capability and knows nothing about ClinAI. Move this to `data/domain`.'
  },
  {
    from: isDataKind('screen'),
    disallow: { to: [...CLINAI_DATA, isDataKind('navigation')] },
    message:
      '`data/screen` only follows the current screen’s lifecycle. Navigating lives in `data/navigation`.'
  }
];

module.exports = ({ files, appDir }) => ({
  files,
  plugins: { boundaries },
  settings: {
    'boundaries/root-path': REPO_ROOT,
    'boundaries/legacy-templates': false,
    'boundaries/elements': [...(appDir ? appElements(appDir) : []), ...SHARED_ELEMENTS],
    'boundaries/files': appDir ? appFiles(appDir) : []
  },
  rules: {
    'boundaries/dependencies': [
      'error',
      {
        default: 'disallow',
        checkInternals: true,
        checkAllOrigins: true,
        checkUnknownLocals: true,
        message: notAllowedMessage,
        policies: POLICIES
      }
    ]
  }
});
