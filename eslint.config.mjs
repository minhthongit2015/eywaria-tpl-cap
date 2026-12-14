import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  prettier,
  {
    languageOptions: {
      parserOptions: {
        // This config file and the per-package `scripts/*.mjs` build helpers sit outside
        // every package tsconfig `include`, so they are the files the type-aware rules need
        // a fallback project for. `vite.config.ts` and `vitest.config.ts` are already claimed
        // by their package tsconfigs and must not be listed here: `projectService` rejects a
        // file claimed twice.
        projectService: {
          allowDefaultProject: ['*.mjs', 'packages/*/scripts/*.mjs'],
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    // The `scripts/*.mjs` helpers are the only files here that run in Node rather than in a
    // browser, so they are the only ones that may reach for these two globals. Declared by
    // hand rather than through the `globals` package: two names do not earn a dependency.
    files: ['packages/*/scripts/*.mjs'],
    languageOptions: {
      globals: { console: 'readonly', process: 'readonly' },
    },
  },
  {
    ignores: [
      '**/dist/**',
      '**/node_modules/**',
      // ESLint does not read `.gitignore`, so the build output it lists has to be
      // repeated here — `android/app/build/` fills with copies of the web bundle.
      '**/build/**',
      // The web bundle `cap sync` copies into the native projects. It is `dist/`
      // under another name, and linting it means linting the build output.
      'packages/mobile/android/app/src/main/assets/**',
      'packages/mobile/ios/App/public/**',
    ],
  },
);
