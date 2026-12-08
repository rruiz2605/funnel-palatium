import { test as base, expect } from '@playwright/test';
import { mkdtemp, readFile, rmdir, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AddressInfo } from 'node:net';
import type { VenueConfig } from '../src/app/venue';
import { startPreview } from '../scripts/server.mjs';

export const now = new Date('2030-04-05T01:30:00Z');
export const siteUrl = 'https://palatium.example.test';
type Configure = (overrides: Partial<VenueConfig>) => Promise<void>;

export const test = base.extend<{
  preview: { url: string; configure: Configure };
  configure: Configure;
  enableMetaPixel: boolean;
}>({
  enableMetaPixel: [false, { option: true }],
  preview: async ({ enableMetaPixel }, use) => {
    const original: VenueConfig = JSON.parse(await readFile('public/config/palatium.json', 'utf8'));
    const dir = await mkdtemp(join(tmpdir(), 'palatium-e2e-'));
    const configFile = join(dir, 'palatium.json');
    const configure: Configure = async overrides => {
      await writeFile(configFile, JSON.stringify({ ...original, ...overrides }));
    };
    await configure({});
    try {
      const server = await startPreview({ port: 0, configFile, now, siteUrl, enableMetaPixel });
      try {
        const { port } = server.address() as AddressInfo;
        await use({ url: `http://localhost:${port}`, configure });
      } finally {
        await new Promise<void>((resolve, reject) =>
          server.close((error?: Error) => error ? reject(error) : resolve()));
      }
    } finally {
      await unlink(configFile);
      await rmdir(dir);
    }
  },
  baseURL: async ({ preview }, use) => { await use(preview.url); },
  configure: async ({ preview }, use) => { await use(preview.configure); },
});

export { expect };
