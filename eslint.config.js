// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
    rules: {
      'react/display-name': 'off',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/src/features/*/*', '!@/src/features/*/index'],
              message: 'Importe a feature pelo index.ts (src/features/<nome>).',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/features/**'],
    rules: { 'no-restricted-imports': 'off' },
  },
]);
