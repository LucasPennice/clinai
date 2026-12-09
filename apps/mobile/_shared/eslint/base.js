const { globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettier = require('eslint-plugin-prettier');
const unusedImports = require('eslint-plugin-unused-imports');
const noRelativeImportPaths = require('eslint-plugin-no-relative-import-paths');
const eslintConfigPrettier = require('eslint-config-prettier/flat');
const clinai = require('@clinai/shared/eslint/plugin.cjs');

module.exports = ({ tsconfigPath, tsconfigRootDir, sourceFiles, relativeImports }) => [
  expoConfig,
  globalIgnores([
    '**/*.svg',
    '**/*.mp3',
    '**/*.js',
    '**/node_modules',
    '**/dist',
    '**/android',
    '**/ios',
    '**/.expo'
  ]),
  {
    files: ['**/*.ts', '**/*.tsx'],

    plugins: {
      'unused-imports': unusedImports,
      prettier,
      'no-relative-import-paths': noRelativeImportPaths,
      clinai
    },

    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module'
    },

    settings: {
      'import/resolver': {
        node: {
          extensions: ['.ts', '.tsx'],
          preserveSymlinks: false
        },
        typescript: {
          project: tsconfigPath
        }
      }
    },

    rules: {
      'import/no-named-as-default-member': 'off',
      'import/no-named-as-default': 'off',
      'import/no-unresolved': 'off',
      'import/prefer-default-export': 'off',
      'import/extensions': 'off',
      'import/no-cycle': 'off',
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': [
        'warn',
        {
          vars: 'all',
          varsIgnorePattern: '^_',
          args: 'after-used',
          argsIgnorePattern: '^_'
        }
      ],
      'no-unused-vars': 'off',
      'no-useless-escape': 'off',
      'no-useless-constructor': 'off',
      'no-empty-function': 'off',
      radix: 'off',
      'no-plusplus': 'off',
      curly: ['error', 'all'],
      'no-await-in-loop': 'off',
      'no-console': 'warn',
      'no-use-before-define': 'off',
      'no-undef': 'off',
      'no-shadow': 'off',
      'consistent-return': 'off',
      'max-classes-per-file': 'off',
      'class-methods-use-this': 'off',
      'no-underscore-dangle': 'off',
      'no-param-reassign': 'off',
      'prettier/prettier': 'error',
      'react-hooks/exhaustive-deps': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'no-relative-import-paths/no-relative-import-paths': [
        'error',
        { allowSameFolder: true, ...relativeImports }
      ],
      '@typescript-eslint/no-shadow': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-empty-object-type': 'off'
    }
  },
  {
    files: sourceFiles,
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir
      }
    },
    plugins: { clinai },
    rules: {
      '@typescript-eslint/no-deprecated': 'error',
      'clinai/no-shared-value-property': 'error'
    }
  },
  eslintConfigPrettier
];
