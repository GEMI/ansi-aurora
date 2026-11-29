import js from '@eslint/js';

export default [
  { ignores: ['.bench-cache/**', 'dist/**'] },
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        console: 'readonly',
        process: 'readonly',
        Buffer: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
        global: 'readonly',
        performance: 'readonly',
        queueMicrotask: 'readonly',
      },
    },
    rules: {
      // Code style: Prettier formats the code (npm run format). Only what it leaves alone is
      // checked here, in the form it writes it: a string that contains ' is written with "
      quotes: ['error', 'single', { avoidEscape: true }],
      semi: ['error', 'always'],

      // Best practices
      'no-console': 'off',
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'prefer-const': 'error',
      'no-var': 'error',

      // ES6+ rules
      'prefer-template': 'error',

      // Allow ANSI control characters in regex for color library
      'no-control-regex': 'off',
      'no-useless-escape': 'off',
      'no-empty': 'off',
    },
  },
];
