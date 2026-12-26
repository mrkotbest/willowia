import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts', 'tools/**/*.test.ts'],
    testTimeout: 30_000,
    globalSetup: ['tools/test-setup.ts'],
  },
});
