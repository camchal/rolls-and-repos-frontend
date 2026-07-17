import js from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import react from 'eslint-plugin-react'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import jsxA11y from 'eslint-plugin-jsx-a11y'

// Flat config (ESLint 9). Two security-relevant guarantees fail the build:
//   • react/no-danger (SEC-015) — dangerouslySetInnerHTML is banned outright, so
//     GitHub-supplied strings can only reach the DOM as escaped JSX text.
//   • jsx-a11y recommended (NFR-007) — accessibility violations are errors.
export default tseslint.config(
  // Never lint build output, coverage, or the generated (non-authored) contract types.
  { ignores: ['dist', 'coverage', 'src/api/types.ts'] },

  // Application + test sources.
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      react.configs.flat.recommended,
      react.configs.flat['jsx-runtime'],
      jsxA11y.flatConfigs.recommended,
    ],
    languageOptions: {
      ecmaVersion: 2022,
      globals: { ...globals.browser },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    settings: { react: { version: 'detect' } },
    // react-hooks v7's flat preset still ships a legacy string-array `plugins`,
    // which ESLint 9 flat config rejects — so register it and set its rules here.
    plugins: { 'react-refresh': reactRefresh, 'react-hooks': reactHooks },
    rules: {
      // TypeScript already resolves identifiers; no-undef only double-reports here.
      'no-undef': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      // SEC-015 — no raw HTML injection sink anywhere in the tree.
      'react/no-danger': 'error',
      // SEC-017/018 — no inline style attribute, so the CSP stays style-src 'self'
      // without 'unsafe-inline'. All styling is Tailwind classes / rank-theme CSS.
      'react/forbid-dom-props': ['error', { forbid: ['style'] }],
    },
  },

  // Node-context config/build files.
  {
    files: ['vite.config.ts', 'eslint.config.js', 'scripts/**/*.{js,ts}'],
    languageOptions: { globals: { ...globals.node } },
  },
)
