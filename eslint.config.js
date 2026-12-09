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
      'services/medgemma/**'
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
  },

  {
    files: ['packages/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '@clinai/backend',
                '@clinai/mobile',
                '@clinai/mobile-shared',
                '@clinai/shared'
              ],
              message: 'packages/ is shared by the app and the API: it never imports apps/.'
            },
            {
              group: ['react', 'react-native', 'react-native-*', 'expo', 'expo-*', 'express'],
              message: 'packages/ is pure TypeScript: no React, React Native, Expo or Express.'
            },
            {
              regex: '^(\\.\\./)+apps/',
              message: 'packages/ is shared by the app and the API: it never imports apps/.'
            }
          ]
        }
      ]
    }
  },

  {
    files: ['packages/domain/**/*.ts', 'packages/config/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^(?!\\./|\\.\\./)',
              message: '@clinai/domain and @clinai/config import nothing: only their own files.'
            },
            {
              regex: '^(\\.\\./)+apps/',
              message: 'packages/ is shared by the app and the API: it never imports apps/.'
            }
          ]
        }
      ]
    }
  }
);
