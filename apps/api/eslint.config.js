import path from 'node:path';
import { createRequire } from 'node:module';
import { defineConfig } from 'eslint/config';
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';
import boundaries from 'eslint-plugin-boundaries';
import unusedImports from 'eslint-plugin-unused-imports';
import backend from './eslint-rules/index.js';

const clinai = createRequire(import.meta.url)('@clinai/shared/eslint/plugin.cjs');

const REPO_ROOT = path.resolve(import.meta.dirname, '../..');
const SRC = path.relative(REPO_ROOT, path.join(import.meta.dirname, 'src'));
const INFRA = `${SRC}/infra`;
const FILES = ['src/**/*.ts'];

const local = (pattern) => pattern.slice('apps/api/'.length);

const EXTERNAL_CLIENTS = [
  {
    files: [`${INFRA}/queue.ts`],
    group: ['bullmq', 'ioredis'],
    message:
      'BullMQ y Redis solo se usan desde infra/queue.ts: ahi viven la conexion y la politica de reintentos.'
  },
  {
    files: [`${INFRA}/r2.ts`],
    group: ['@aws-sdk/*'],
    message:
      'R2 solo se usa desde infra/r2.ts: su S3Client lleva connectionTimeout y requestTimeout.'
  },
  {
    files: [`${INFRA}/claude.ts`],
    group: ['@anthropic-ai/*'],
    message:
      'El SDK de Anthropic solo se usa desde infra/claude.ts, con deadline. Lo que llega ahi ya paso por la seudonimizacion.'
  }
];

const toClientPatterns = (allowed) =>
  EXTERNAL_CLIENTS.filter((client) => client !== allowed).map(({ group, message }) => ({
    group,
    message
  }));

const CLIENTS = toClientPatterns();

const POSTGRES = {
  group: ['drizzle-orm', 'drizzle-orm/*', 'pg', 'postgres'],
  message: 'Postgres va en un *.repository.ts.'
};

const OTHER_IO = {
  group: [
    'axios',
    'undici',
    'node:http',
    'node:https',
    'node:http2',
    'node:net',
    'node:tls',
    'node:dgram',
    'http',
    'https',
    'http2',
    'net',
    'tls',
    'dgram'
  ],
  message: 'Una llamada externa va en un cliente de infra/ con deadline.'
};

const IO = [POSTGRES, ...CLIENTS, OTHER_IO];

const EXPRESS = {
  group: ['express', 'express/*'],
  message: 'Express solo en server.ts, routes/, controllers/, middleware/ y respond.ts.'
};

const IDENTITY = {
  group: ['@backend/infra/identity/*'],
  message: 'Un service recibe ids o el User: no importa el Actor ni lo resuelve.'
};

const SCHEMA = {
  group: ['@backend/schema/*', '**/schema/*'],
  message: 'utils no toca el schema.'
};

const CHECKER_IO = {
  group: ['@backend/*', './*.repository.ts', './*.service.ts'],
  message: 'Un checker solo mira argumentos ya cargados: no importa infra, repository ni service.'
};

const REPOSITORY_IMPORTS = {
  regex: [
    '^(?!(?:',
    'drizzle-orm(?:/.+)?',
    '|@backend/schema/.+',
    '|@backend/infra/(?:db|types|clock)\\.ts',
    '|@backend/infra/sql/.+',
    '|@backend/utils/[^/]+/types\\.ts',
    '|@clinai/(?:domain|api|config)',
    '|\\./(?:types|constants)\\.ts',
    '|\\./helpers/.+',
    ')$)'
  ].join(''),
  message:
    'Un *.repository.ts solo habla con Postgres: importa drizzle-orm, el schema, infra/db, infra/sql, tipos y su propio modulo.'
};

const DATE_NOW = {
  selector: "CallExpression[callee.object.name='Date'][callee.property.name='now']",
  message: 'El reloj es I/O: usar now() de infra/clock.ts.'
};

const NEW_DATE = {
  selector: "NewExpression[callee.name='Date'][arguments.length=0]",
  message: 'El reloj es I/O: usar now() de infra/clock.ts.'
};

const THROW_ERROR = {
  selector: "ThrowStatement > NewExpression[callee.name='Error']",
  message: 'Usar BaseError con un AppErrorCode.'
};

const TRY_CATCH = {
  selector: 'TryStatement',
  message: 'Usar tryCatch / tryCatchSync de @clinai/utils en vez de try/catch.'
};

const AWAIT = {
  selector: 'AwaitExpression',
  message: 'Un checker es sincronico: no consulta la base ni el contexto.'
};

const ASYNC = {
  selector: ':function[async=true]',
  message: 'Un checker es sincronico: no consulta la base ni el contexto.'
};

const PARSE = {
  selector: 'CallExpression[callee.property.name=/^(parse|safeParse|parseAsync)$/]',
  message: 'routes/<dominio>.routes.ts es una tabla de rutas: el parseo va en el controller.'
};

const RAW_RESPONSE = {
  selector:
    "CallExpression[callee.object.type='Identifier'][callee.object.name!='respond'][callee.property.name=/^(json|send|sendStatus|sendFile|status|end|redirect|cookie|clearCookie|header|setHeader|writeHead|write|attachment|download|location)$/]",
  message: 'La respuesta HTTP se arma solo en respond.ts: responder con respond.*.'
};

const GLOBAL_FETCH = {
  name: 'fetch',
  message: 'El fetch global solo se llama en infra/fetchExternal.ts, que le pone el deadline.'
};

const GLOBAL_FETCH_PROPERTIES = ['globalThis', 'global'].map((object) => ({
  object,
  property: 'fetch',
  message: GLOBAL_FETCH.message
}));

const WEB_SOCKET = {
  name: 'WebSocket',
  message:
    'Un socket propio no tiene deadline: la llamada externa va por fetchExternal o por un SDK con timeouts en infra/.'
};

const DEFERRED_WORK_MESSAGE =
  'Nada corre despues de responder fuera de una cola: el trabajo diferido se encola con infra/queue.ts.';

const TIMERS = ['setTimeout', 'setInterval', 'setImmediate'].map((name) => ({
  name,
  message: DEFERRED_WORK_MESSAGE
}));

const NEXT_TICK = { object: 'process', property: 'nextTick', message: DEFERRED_WORK_MESSAGE };

const PROCESS_ENV = {
  object: 'process',
  property: 'env',
  message: 'Las variables de entorno se leen y validan solo en infra/env.ts: importar env de ahi.'
};

const TRANSACTION = {
  property: 'transaction',
  message: 'Las transacciones se abren solo con runInTransaction de infra/db.ts.'
};

const RESTRICTED_PROPERTIES = [TRANSACTION, PROCESS_ENV, NEXT_TICK, ...GLOBAL_FETCH_PROPERTIES];

const PROPERTY_OWNERS = [
  { file: `${INFRA}/db.ts`, allowed: TRANSACTION },
  { file: `${INFRA}/env.ts`, allowed: PROCESS_ENV }
];

const TYPED_RULES = {
  '@typescript-eslint/no-floating-promises': ['error', { checkThenables: true, ignoreVoid: false }],
  '@typescript-eslint/no-misused-promises': 'error',
  '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }]
};

const isElement = (...types) => ({ element: { types: { anyOf: types } } });
const isFile = (...categories) => ({ file: { categories: { anyOf: categories } } });
const typeOnly = (...types) => ({
  to: isElement(...types),
  dependency: { kind: 'type' }
});

const BASE_SYNTAX = [DATE_NOW, NEW_DATE, THROW_ERROR, TRY_CATCH];

const syntax = (...selectors) => ({ 'no-restricted-syntax': ['error', ...selectors] });
const imports = (...patterns) => ({ 'no-restricted-imports': ['error', { patterns }] });

const layer = (patterns, rules, ignores = []) => ({
  files: patterns.map(local),
  ignores: ignores.map(local),
  rules
});

export default defineConfig([
  { ignores: ['eslint-rules/**', 'eslint.config.js'] },
  js.configs.recommended,
  tseslint.configs.recommended,
  prettier,
  {
    files: FILES,
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname
      }
    },
    plugins: { boundaries, 'unused-imports': unusedImports, backend, clinai },
    settings: {
      'import/resolver': {
        typescript: { project: path.join(import.meta.dirname, 'tsconfig.json') }
      },
      'boundaries/root-path': REPO_ROOT,
      'boundaries/legacy-templates': false,
      'boundaries/files': [
        { category: 'repository', pattern: '**/*.repository.ts' },
        { category: 'httpFile', pattern: `${SRC}/respond.ts` },
        { category: 'entry', pattern: `${SRC}/{server,worker}.ts` },
        { category: 'aiClient', pattern: `${INFRA}/claude.ts` }
      ],
      'boundaries/elements': [
        { type: 'route', partialMatch: false, pattern: `${SRC}/routes` },
        { type: 'job', partialMatch: false, pattern: `${SRC}/jobs` },
        { type: 'http', partialMatch: false, pattern: `${SRC}/middleware` },
        { type: 'controller', partialMatch: false, pattern: `${SRC}/controllers` },
        { type: 'workflow', partialMatch: false, pattern: `${SRC}/workflows` },
        {
          type: 'module',
          partialMatch: false,
          pattern: `${SRC}/modules/*`,
          capture: ['moduleName']
        },
        { type: 'infra', partialMatch: false, pattern: [`${SRC}/infra`, `${SRC}/schema`] },
        { type: 'util', partialMatch: false, pattern: `${SRC}/utils/*`, capture: ['utilDomain'] },
        { type: 'package', partialMatch: false, pattern: 'packages/*', capture: ['packageName'] }
      ]
    },
    rules: {
      ...TYPED_RULES,
      'unused-imports/no-unused-imports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'max-lines-per-function': ['error', 80],
      'backend/no-detached-promise-chain': 'error',
      'backend/no-dynamic-import': 'error',
      'backend/layer-file-naming': 'error',
      'boundaries/no-unknown-files': 'error',
      'clinai/no-comments': 'error',
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          checkInternals: true,
          checkAllOrigins: true,
          checkUnknownLocals: true,
          policies: [
            { allow: { to: { module: { origin: ['external', 'core'] } } } },
            { allow: { dependency: { relationship: { to: 'internal' } } } },
            { allow: { to: isElement('package') } },
            {
              from: isFile('entry'),
              allow: { to: [isElement('route', 'job', 'http', 'infra'), isFile('httpFile')] }
            },
            {
              from: isElement('route'),
              allow: { to: [isElement('controller', 'http', 'infra'), isFile('httpFile')] }
            },
            {
              from: isElement('http'),
              allow: { to: [isElement('http', 'infra'), isFile('httpFile')] }
            },
            { from: isFile('httpFile'), allow: { to: isElement('infra') } },
            {
              from: isElement('controller'),
              allow: { to: [isElement('workflow'), isFile('httpFile')] }
            },
            { from: isElement('controller'), allow: typeOnly('http') },
            { from: isElement('job'), allow: { to: isElement('workflow') } },
            { from: isElement('job'), allow: typeOnly('infra') },
            {
              from: isElement('workflow'),
              allow: {
                to: [
                  isElement('infra', 'util'),
                  { element: { type: 'module', fileInternalPath: 'index.ts' } }
                ]
              }
            },
            {
              from: isElement('module'),
              allow: {
                to: [
                  isElement('infra', 'util'),
                  {
                    element: {
                      type: 'module',
                      captured: { moduleName: '{{ from.element.captured.moduleName }}' }
                    }
                  }
                ]
              }
            },
            { from: isElement('infra'), allow: { to: isElement('infra') } },
            { from: isElement('util'), allow: { to: isElement('util') } },
            {
              from: isElement('workflow'),
              disallow: { to: isElement('workflow') },
              message: 'Un workflow no importa otro workflow.'
            },
            {
              disallow: { to: isFile('aiClient'), dependency: { kind: 'value' } },
              message:
                'Claude se llama solo desde modules/aiEgress: ahi se seudonimiza lo que sale y se reidentifica lo que vuelve (R08).'
            },
            {
              from: { element: { type: 'module', captured: { moduleName: 'aiEgress' } } },
              allow: { to: isFile('aiClient') }
            },
            {
              disallow: { to: { module: { origin: 'external', source: '@backend/*' } } },
              message: 'El alias @backend no resolvio: falta en apps/api/tsconfig.json.'
            }
          ]
        }
      ]
    }
  },
  layer([`${SRC}/**/*.ts`], syntax(...BASE_SYNTAX), [`${INFRA}/**`, `${SRC}/schema/**`]),
  layer([`${INFRA}/**/*.ts`, `${SRC}/schema/**/*.ts`], syntax(THROW_ERROR, TRY_CATCH)),
  layer([`${SRC}/routes/**/*.ts`], syntax(...BASE_SYNTAX, PARSE, RAW_RESPONSE)),
  layer(
    [`${SRC}/controllers/**/*.ts`, `${SRC}/middleware/**/*.ts`],
    syntax(...BASE_SYNTAX, RAW_RESPONSE)
  ),
  layer([`${SRC}/modules/**/*.checker.ts`], syntax(...BASE_SYNTAX, AWAIT, ASYNC)),

  layer([`${SRC}/server.ts`, `${SRC}/routes/**/*.ts`, `${SRC}/middleware/**/*.ts`], imports(...IO)),
  layer([`${SRC}/respond.ts`], imports(...IO)),
  layer([`${SRC}/controllers/**/*.ts`], imports(...IO)),
  layer([`${SRC}/worker.ts`, `${SRC}/jobs/**/*.ts`], imports(...IO, EXPRESS)),
  layer([`${SRC}/workflows/**/*.ts`], imports(...IO, EXPRESS)),
  layer([`${SRC}/modules/**/*.ts`], imports(...IO, EXPRESS, IDENTITY), [
    '**/*.repository.ts',
    '**/*.checker.ts'
  ]),
  layer([`${SRC}/modules/**/*.checker.ts`], imports(...IO, EXPRESS, CHECKER_IO)),
  layer([`${SRC}/modules/**/*.repository.ts`], {
    'no-restricted-imports': ['error', { patterns: [REPOSITORY_IMPORTS] }]
  }),
  layer([`${SRC}/utils/**/*.ts`], imports(...IO, EXPRESS, SCHEMA)),
  layer(
    [`${INFRA}/**/*.ts`, `${SRC}/schema/**/*.ts`],
    imports(EXPRESS, ...CLIENTS),
    EXTERNAL_CLIENTS.flatMap(({ files }) => files)
  ),
  ...EXTERNAL_CLIENTS.map((client) =>
    layer(client.files, imports(EXPRESS, ...toClientPatterns(client)))
  ),

  {
    files: [`${SRC}/controllers/*.ts`, `${SRC}/jobs/*.ts`].map(local),
    rules: { 'backend/one-workflow-per-handler': 'error' }
  },
  {
    files: [
      `${SRC}/modules/**/*.checker.ts`,
      `${SRC}/modules/*/helpers/**/*.ts`,
      `${SRC}/utils/**/*.ts`
    ].map(local),
    rules: { 'backend/or-throw-naming': 'error' }
  },
  {
    files: [`${SRC}/modules/*/helpers/**/*.ts`, `${SRC}/utils/**/*.ts`].map(local),
    rules: { 'backend/one-export-per-file': 'error' }
  },
  {
    files: [`${SRC}/schema/**/*.ts`].map(local),
    rules: { 'backend/require-on-delete': 'error' }
  },
  {
    files: [`${SRC}/modules/*/index.ts`].map(local),
    rules: { 'backend/module-entry': 'error' }
  },

  layer(
    [`${SRC}/**/*.ts`],
    { 'no-restricted-globals': ['error', GLOBAL_FETCH, WEB_SOCKET, ...TIMERS] },
    [`${INFRA}/**`]
  ),
  layer([`${INFRA}/**/*.ts`], { 'no-restricted-globals': ['error', GLOBAL_FETCH, WEB_SOCKET] }, [
    `${INFRA}/fetchExternal.ts`
  ]),
  layer([`${INFRA}/fetchExternal.ts`], { 'no-restricted-globals': ['error', WEB_SOCKET] }),

  layer([`${SRC}/**/*.ts`], { 'no-restricted-properties': ['error', ...RESTRICTED_PROPERTIES] }, [
    ...PROPERTY_OWNERS.map(({ file }) => file),
    `${INFRA}/fetchExternal.ts`
  ]),
  ...PROPERTY_OWNERS.map(({ file, allowed }) =>
    layer([file], {
      'no-restricted-properties': [
        'error',
        ...RESTRICTED_PROPERTIES.filter((property) => property !== allowed)
      ]
    })
  ),
  layer([`${INFRA}/fetchExternal.ts`], {
    'no-restricted-properties': [
      'error',
      ...RESTRICTED_PROPERTIES.filter((property) => !GLOBAL_FETCH_PROPERTIES.includes(property))
    ]
  })
]);
