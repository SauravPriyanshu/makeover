import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';
import nextVitals from 'eslint-config-next/core-web-vitals';

export default defineConfig([
  globalIgnores([
    '**/node_modules/**',
    '**/.next/**',
    '**/dist/**',
    '**/out/**',
    '**/build/**',
    '**/next-env.d.ts',
    '**/coverage/**',
  ]),
  ...tseslint.configs.recommended,
  {
    files: ['apps/web/**/*.{ts,tsx,js,jsx,mjs}'],
    extends: [...nextVitals],
    settings: {
      next: {
        rootDir: 'apps/web',
      },
    },
    rules: {
      // Components must use Tailwind design tokens (CSS vars), never raw hex values.
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Literal[value=/#[0-9a-fA-F]{3,8}\\b/]',
          message:
            'Use design system Tailwind tokens or CSS variables instead of raw hex colours in components.',
        },
      ],
    },
  },
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
]);
