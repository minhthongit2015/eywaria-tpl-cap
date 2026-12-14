import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Node, not jsdom: everything under test here is renderer-independent by
    // construction. A core or contract suite that needs a DOM is a sign product
    // behaviour leaked into the presentation layer.
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
