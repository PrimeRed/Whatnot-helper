import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// The whole project's unit-test runner: no module owns it.
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    include: ['src/**/*.test.{ts,tsx}', 'tools/checks/**/*.test.mjs'],
    environment: 'jsdom',
    reporters: ['./tools/checks/quiet-vitest.mjs'],
    restoreMocks: true,
    unstubGlobals: true,
    allowOnly: false,
    retry: 0,
  },
});
