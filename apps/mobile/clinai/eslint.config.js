const path = require('node:path');
const { defineConfig } = require('eslint/config');
const base = require('@clinai/mobile-shared/eslint/base');
const boundaries = require('@clinai/mobile-shared/eslint/boundaries');
const architecture = require('@clinai/mobile-shared/eslint/architecture');

const REPO_ROOT = path.resolve(__dirname, '../../..');
const SOURCE_FILES = ['app/**/*.{ts,tsx}'];

module.exports = defineConfig([
  ...base({
    tsconfigPath: path.resolve(__dirname, 'tsconfig.json'),
    tsconfigRootDir: __dirname,
    sourceFiles: SOURCE_FILES,
    relativeImports: { rootDir: 'app', prefix: '@mobile' }
  }),
  boundaries({ files: SOURCE_FILES, appDir: path.relative(REPO_ROOT, __dirname) }),
  ...architecture({ appDir: 'app' })
]);
