// eslint.config.mjs
// ESLint flat configuration for JavaScript and JavaScript modules.
import globals from 'globals';
import js from '@eslint/js';
import css from '@eslint/css';

import securityPlugin from 'eslint-plugin-security';
import noUnsanitizedPlugin from 'eslint-plugin-no-unsanitized';

export default [
  // Block 2: Dedicated Security Configuration
  {
    files: ['ext/scripts/**/*.js'],
    plugins: {
      security: securityPlugin,
      'no-unsanitized': noUnsanitizedPlugin,
    },
    rules: {
      ...securityPlugin.configs.recommended.rules,
      ...noUnsanitizedPlugin.configs.recommended.rules,
    },
  },
  {
    ignores: [
      'ext/js/**',
      'ext/test/qunit.js',
      'site/**',
      '**/*.min.js',
      '**/*.min.css',
    ],
  },
  {
    files: ['**/*.{js,mjs,cjs}'],
    rules: {
      ...js.configs.recommended.rules,
    },
  },
  {
    files: ['ext/.web-ext-chrome.mjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
  },
  {
    files: [
      'ext/scripts/**/*.js',
      'ext/test/**/*.js',
      'ext/test/**/*.mjs',
    ],
    languageOptions: {
      ecmaVersion: 'latest',
      parserOptions: {
        ecmaFeatures: {
          impliedStrict: true,
        },
      },
      globals: {
        ...globals.browser,
        browser: 'readonly', // browser is for firefox only
        chrome: 'readonly',
      },
    },
    linterOptions: {
      noInlineConfig: false,
      reportUnusedDisableDirectives: 'error',
    },
    rules: {
      'no-useless-assignment': 'error',
      'require-atomic-updates': 'error',
      'accessor-pairs': 'warn',
      'symbol-description': 'warn',
      'no-eval': 'error',
      'no-empty-function': 'warn',
      'no-empty': 'warn',
      'no-else-return': 'warn',
      'no-bitwise': 'warn',
      'no-var': 'warn',
      'no-undefined': 'warn',
      'no-undef-init': 'warn',
      'no-useless-constructor': 'warn',
      'no-useless-concat': 'warn',
      'no-useless-computed-key': 'warn',
      'no-unneeded-ternary': 'warn',
      'prefer-template': 'warn',
      'prefer-spread': 'warn',
      'prefer-rest-params': 'warn',
      'prefer-const': 'warn',
      'prefer-arrow-callback': 'warn',
      'operator-assignment': 'warn',
      'no-throw-literal': 'warn',
      'no-script-url': 'warn',
      'no-return-assign': 'warn',
      'no-proto': 'warn',
      'no-param-reassign': 'warn',
      'no-octal-escape': 'warn',
      'no-object-constructor': 'warn',
      'no-new-wrappers': 'warn',
      'no-new-func': 'warn',
      'no-new': 'warn',
      'no-nested-ternary': 'warn',
      'no-negated-condition': 'warn',
      'no-multi-assign': 'warn',
      'no-loop-func': 'warn',
      'no-lonely-if': 'warn',
      'no-implied-eval': 'warn',
      'no-implicit-globals': 'warn',
      'no-implicit-coercion': 'warn',
      'default-case-last': 'warn',
      'dot-notation': 'warn',
      eqeqeq: 'warn',
      'no-extend-native': 'error',
    },
  },
  // QUnit test files
  {
    files: ['ext/test/qunit-bridge.js', 'ext/test/tests-*.js'],
    languageOptions: {
      globals: {
        ...globals.qunit,
      },
    },
    rules: {
      'no-undefined': 'off',
    },
  },
  {
    files: ['ext/test/tests-errors.js'],
    languageOptions: {
      globals: {
        ...globals.qunit,
        Security: 'readonly',
      },
    },
    rules: {
      'no-undefined': 'off',
    },
  },
  {
    files: ['ext/test/tests-downloads.js'],
    languageOptions: {
      globals: {
        ...globals.qunit,
        Downloads: 'readonly',
      },
    },
    rules: {
      'no-undefined': 'off',
    },
  },
  {
    files: ['ext/test/tests-security.js'],
    languageOptions: {
      globals: {
        ...globals.qunit,
        global: 'readonly',
      },
    },
    rules: {
      'no-undefined': 'off',
    },
  },
  // Puppeteer / Node test files
  {
    files: ['ext/test/**/*.mjs'],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
    rules: {
      'no-undefined': 'off',
    },
  },
  // CSS support, https://eslint.org/blog/2025/02/eslint-css-support/
  {
    files: ['ext/css/**/*.css'],
    language: 'css/css',
    ...css.configs.recommended,
    rules: {
      ...css.configs.recommended.rules,
      'css/use-baseline': 'off',
      'css/font-family-fallbacks': 'off',
      'css/no-invalid-properties': [
        'error',
        {
          allowUnknownVariables: true,
        },
      ],
    },
  },
];
