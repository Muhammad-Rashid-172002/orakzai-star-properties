import { defineConfig } from 'vitest/config';

/** Security-rules tests: need the Firestore + Storage emulators (`npm run test:rules` starts them). */
export default defineConfig({
  test: {
    include: ['tests/rules/**/*.test.ts'],
    environment: 'node',
    // Test files share one emulator, so run them one after another.
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 30_000,
  },
});
