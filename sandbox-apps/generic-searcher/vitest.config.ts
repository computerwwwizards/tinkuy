import { defineProject } from 'vitest/config';

export default defineProject({
  resolve: {
    conditions: ['mock'],
  },
  test: {
    server: {
      deps: {
        inline: ['@computerwwwizards/dependency-injection'],
      },
    },
  },
});
