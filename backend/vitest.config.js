import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Fresh in-memory database and a test-only secret: tests never touch ppdk.db or .env.
    env: { DB_FILE: ':memory:', JWT_SECRET: 'test-only-secret' },
  },
});
