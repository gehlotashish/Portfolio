import { defineConfig } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.resolve(__dirname, '../backend');

export default defineConfig({
  testDir: './e2e',
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:5066',
    channel: 'chrome',
    headless: true,
    viewport: { width: 1280, height: 800 },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'node src/server.js',
    cwd: backendDir,
    url: 'http://127.0.0.1:5066/api/health',
    reuseExistingServer: false,
    timeout: 30_000,
    env: {
      PORT: '5066',
      NODE_ENV: 'production',
      MONGODB_URI: 'mongodb://127.0.0.1:27017/ashish_portfolio_e2e_test',
      JWT_SECRET: 'e2e_test_super_secret_key_for_playwright_suite_2026',
      JWT_EXPIRES_IN: '1d',
      CLIENT_URL: 'http://127.0.0.1:5066',
      ADMIN_NAME: 'E2E Test Admin',
      ADMIN_EMAIL: 'e2e-admin@ashishgehlot.dev',
      ADMIN_PASSWORD: 'E2eTestPass@2026',
      CONTACT_EMAIL: 'e2e-contact@ashishgehlot.dev',
      CONTACT_PHONE: '+91 99999 00000',
      GITHUB_URL: 'https://github.com/gehlotashish',
      LINKEDIN_URL: 'https://www.linkedin.com/in/ashish-gehlot-9133b6270',
      YEARS_OF_LEARNING: '3+',
      COLLEGE_NAME: 'Test Engineering College',
      UNIVERSITY_NAME: 'Test Technical University',
      PASSING_YEAR: '2025',
    },
  },
});
