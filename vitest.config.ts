import { defineConfig } from 'vitest/config';
import { fileURLToPath, URL } from 'node:url';

/** Unit tests: fast, no emulators needed (`npm test`). */
export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
});
