const path = require('node:path');
const { defineConfig } = require('eslint/config');
const base = require('./eslint/base');
const boundaries = require('./eslint/boundaries');
const architecture = require('./eslint/architecture');

const SOURCE_FILES = ['**/*.{ts,tsx}'];

module.exports = defineConfig([
  ...base({
    tsconfigPath: path.resolve(__dirname, 'tsconfig.json'),
    tsconfigRootDir: __dirname,
    sourceFiles: SOURCE_FILES,
    relativeImports: { rootDir: '', prefix: '@clinai/mobile-shared' }
  }),
  boundaries({ files: SOURCE_FILES }),
  ...architecture({ sharedDir: '' })
]);
