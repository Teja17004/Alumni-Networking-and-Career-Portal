import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      // Flags any named loader function called from useEffect if it contains a setState
      // call anywhere in its body, regardless of await timing - fires on the standard
      // "load data on mount, reuse the same loader after actions" pattern used throughout
      // this app. Kept as a warning rather than disabled outright.
      'react-hooks/set-state-in-effect': 'warn',
    },
  },
])
