import fs from 'node:fs';
import { defineConfig } from '@playwright/test';

const localCachedChrome =
  'C:\\Users\\saura\\AppData\\Local\\ms-playwright\\chromium-1255\\chrome-win64\\chrome.exe';

export default defineConfig({
  testDir: './e2e',
  timeout: 45_000,
  expect: {
    timeout: 8_000,
  },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:3005',
    trace: 'off',
    screenshot: 'only-on-failure',
    launchOptions: fs.existsSync(localCachedChrome)
      ? { executablePath: localCachedChrome }
      : undefined,
  },
  webServer: {
    command: 'node node_modules/next/dist/bin/next start --port 3005 --hostname 127.0.0.1',
    cwd: 'apps/web',
    url: 'http://127.0.0.1:3005/contact',
    timeout: 30_000,
    reuseExistingServer: false,
  },
});
