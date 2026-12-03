import { defineProject } from 'vitest/config';

export default defineProject({
  test: {
    server: {
      deps: {
        inline: ['@computerwwwizards/dependency-injection'],
      },
    },
  },
});
