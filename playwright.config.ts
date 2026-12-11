import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4173';

export default defineConfig({
  testDir: './tests',
  workers: 1,
  use: { baseURL, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'node --import tsx server.ts',
    url: baseURL,
    env: { PORT: '4173', HOST: '127.0.0.1', NODE_ENV: 'production', GEMINI_API_KEY: '' },
  },
});
