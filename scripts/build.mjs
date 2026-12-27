import { cp, mkdir, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { build } from 'esbuild';
import { campaignRedirects, configPath, outputRoot, projectRoot, publicRoot, robots, siteOrigin, sitemap } from './site.mjs';

const config = JSON.parse(await readFile(configPath, 'utf8'));
const siteUrl = siteOrigin(config.siteUrl);
const previous = await realpath(outputRoot).catch(error => {
  if (error.code !== 'ENOENT') throw error;
});
if (previous) {
  if (relative(await realpath(projectRoot), previous) !== join('dist', 'palatium')) {
    throw new Error('La carpeta de salida está fuera del directorio de compilación.');
  }
  await rm(previous, { recursive: true });
}
await mkdir(publicRoot, { recursive: true });
await cp(join(projectRoot, 'public'), publicRoot, { recursive: true });

await Promise.all([
  build({
    absWorkingDir: projectRoot, entryPoints: { site: 'src/main.ts' },
    outdir: join(publicRoot, 'assets'), bundle: true, minify: true, format: 'esm',
    target: 'es2020', external: ['/fonts/*', '/media/*'], logLevel: 'info',
  }),
  build({
    absWorkingDir: projectRoot, entryPoints: ['src/render/page.ts'],
    outfile: join(outputRoot, 'render.mjs'), bundle: true, platform: 'node',
    format: 'esm', target: 'node22', logLevel: 'silent',
  }),
]);

const { campaigns, renderPage } = await import('../dist/palatium/render.mjs');
const now = new Date();
for (const campaign of campaigns) {
  const directory = join(publicRoot, campaign.path.slice(1));
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, 'index.html'), renderPage(campaign, config, { now, siteUrl }));
}
const redirects = [...campaignRedirects].flatMap(([from, to]) =>
  [from, from + '/', from + '/index.html'].map(path => `${path} ${to} 301`));
await writeFile(join(publicRoot, '_redirects'), redirects.join('\n') + '\n');
await writeFile(join(publicRoot, 'robots.txt'), robots(siteUrl));
if (siteUrl) await writeFile(join(publicRoot, 'sitemap.xml'), sitemap(campaigns, siteUrl));
console.log('HTML generado en dist/palatium/browser para ' + campaigns.map(page => page.path).join(', '));
