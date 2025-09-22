// eslint.config.mjs
import eslint from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import vuePlugin from 'eslint-plugin-vue'
import vueParser from 'vue-eslint-parser'
import prettierPlugin from 'eslint-plugin-prettier'
import configPrettier from 'eslint-config-prettier'

import jsoncPlugin from 'eslint-plugin-jsonc'
import jsoncParser from 'jsonc-eslint-parser'

export default [
  // Ignore generated + config files so typed rules don't try to parse them
  {
    ignores: [
      '.nuxt/**',
      '.output/**',
      'node_modules/**',
      'dist/**',
      // common config files that shouldn't be linted with TS type-aware rules
      'eslint.config.*',
      'tailwind.config.*',
      'postcss.config.*',
      'vite.config.*'
    ],
  },

  // Base JS recommended (for plain JS files)
  eslint.configs.recommended,

  // Vue (flat) presets
  ...vuePlugin.configs['flat/recommended'],
// JSON / JSONC / JSON5 linting (with Prettier)
    {
    files: ['**/*.{json,jsonc,json5}'],
    languageOptions: {
      parser: jsoncParser
    },
    plugins: {
      jsonc: jsoncPlugin,
      // prettier is already imported in your config; include if not:
      // prettier: prettierPlugin
    },
    rules: {
      // Let Prettier handle formatting errors in JSON too
      'prettier/prettier': ['error', { usePrettierrc: true }],

      // Optional nice-to-haves (enable if you want)
      // 'jsonc/sort-keys': ['warn', { pathPattern: '^$' }], // sort top-level keys
      // 'jsonc/array-bracket-newline': ['warn', { multiline: true }],
      // 'jsonc/array-element-newline': ['warn', 'consistent']
    }
  },

  // -----------------------------
  // JS-only block (no type-aware TS here)
  // -----------------------------
  {
    files: ['**/*.{js,jsx,mjs,cjs}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.node },
      // Use default parser (espree) for plain JS; do NOT attach TS parser here
    },
    plugins: { prettier: prettierPlugin },
    rules: {
      'no-console': 'warn',
      'no-debugger': 'warn',
      // Show Prettier issues as ESLint errors
      'prettier/prettier': ['error', { usePrettierrc: true }],
    },
  },

  // -----------------------------
  // TS + Vue SFC block (typed)
  // -----------------------------
  // Use the type-aware presets ONLY for TS and Vue files
  ...tseslint.configs.recommendedTypeChecked,
  {
    files: ['**/*.{ts,tsx,vue}'],
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        parser: tseslint.parser,
        project: ['./tsconfig.json'],     // enables typed rules
        extraFileExtensions: ['.vue'],
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: {
      vue: vuePlugin,
      '@typescript-eslint': tseslint.plugin,
      prettier: prettierPlugin,
    },
    rules: {
      // Your original rules (plus the v10 replacement)
      'no-console': 'warn',
      'no-debugger': 'warn',

      'vue/multi-word-component-names': 'off',
      'vue/max-attributes-per-line': 'off',
      'vue/require-toggle-inside-transition': 'off',
      'vue/no-v-html': 'off',
      'vue/component-definition-name-casing': ['error', 'kebab-case'],
      'vue/block-order': ['error', { order: ['template', 'script', 'style'] }], // ← replaces old component-tags-order

      'vue/no-undef-components': [
        'error',
        {
          ignorePatterns: [


            

            // Nuxt auto-registered components
            'NuxtRouteAnnouncer',
            'NuxtWelcome',
            'NuxtLink',
            'NuxtPage',
            'NuxtLayout',
            'ClientOnly'
          ],
        },
      ],

      '@typescript-eslint/naming-convention': [
        'warn',
        { selector: ['enum', 'enumMember'], format: ['PascalCase', 'UPPER_CASE'] },
        { selector: ['variableLike'], format: ['camelCase'], leadingUnderscore: 'allow' },
        { selector: 'interface', format: ['PascalCase'], custom: { regex: '^I[A-Z]', match: true } },
        { selector: 'variable', modifiers: ['const'], format: ['UPPER_CASE', 'PascalCase', 'camelCase'] },
      ],

      // Prettier integration
      'prettier/prettier': ['error', { usePrettierrc: true }],
    },
  },

  // Your legacy override
  {
    files: ['src/models/swagger/*.ts', 'src/models/swagger-partners/*.ts'],
    rules: { 'no-redeclare': 'off' },
  },
]
