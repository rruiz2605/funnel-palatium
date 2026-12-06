import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

// Use installed Chrome on Windows. Other platforms can use Playwright's Chromium.
const chrome = join(process.env['ProgramFiles'] ?? '', 'Google/Chrome/Application/chrome.exe');
const channel = process.platform === 'win32' && existsSync(chrome) ? 'chrome' : undefined;

export default defineConfig({
  testDir: '.',
  testMatch: '**/*.spec.ts',
  outputDir: '../test-results',
  workers: 2,
  timeout: 30_000,
  use: {
    baseURL: process.env['PALATIUM_URL'] ?? 'http://localhost:4200',
    channel,
    locale: 'es-PE',
    // Check that the business applies Lima time even when the visitor is abroad.
    timezoneId: 'Asia/Tokyo',
    contextOptions: { reducedMotion: 'reduce' },
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'móvil', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
    { name: 'escritorio', use: { viewport: { width: 1440, height: 900 } } },
  ],
});
