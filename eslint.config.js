import { createRequire } from 'node:module';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';
import pluginPromise from 'eslint-plugin-promise';
import unusedImports from 'eslint-plugin-unused-imports';

const clinai = createRequire(import.meta.url)('./apps/_shared/eslint/plugin.cjs');

export default defineConfig(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/.expo/**',
      '.claude/**',
      'apps/mobile/**',
      'apps/api/**',
      'services/**'
    ]
  },

  js.configs.recommended,
  tseslint.configs.recommended,
  pluginPromise.configs['flat/recommended'],
  prettier,

  {
    plugins: { 'unused-imports': unusedImports, clinai },
    rules: {
      'unused-imports/no-unused-imports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-empty-object-type': 'off',
      'clinai/no-comments': 'error'
    }
  },

  {
    files: ['**/*.{js,mjs}'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: globals.node }
  },

  {
    files: ['**/*.cjs'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'commonjs', globals: globals.node },
    rules: { '@typescript-eslint/no-require-imports': 'off' }
  },

  {
    files: ['packages/**/*.{ts,tsx}'],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname }
    },
    rules: { '@typescript-eslint/no-deprecated': 'error' }
  }
);
