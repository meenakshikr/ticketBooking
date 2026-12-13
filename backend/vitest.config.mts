import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  resolve: {
    // Lets tests import via `src/...` (previously provided by Jest's moduleNameMapper)
    alias: {
      src: path.resolve(import.meta.dirname, 'src'),
      tests: path.resolve(import.meta.dirname, 'tests'),
    },
  },
  test: {
    environment: 'node',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    pool: 'forks',
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 60000,
    env: {
      NODE_ENV: 'test',
      MONGO_URI: 'mongodb://placeholder',
      JWT_SECRET: 'test-secret-123456',
    },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/server.ts'],
    },
  },
});