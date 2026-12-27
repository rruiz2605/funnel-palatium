import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';
import { campaigns, renderPage } from '../dist/palatium/render.mjs';
import { campaignRedirects, configPath, publicRoot, robots, siteOrigin, sitemap } from './site.mjs';

const compress = promisify(gzip);
const types = {
  '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.avif': 'image/avif',
  '.woff2': 'font/woff2', '.txt': 'text/plain', '.json': 'application/json',
};

async function send(req, res, type, content, status = 200) {
  let body = Buffer.isBuffer(content) ? content : Buffer.from(content);
  res.statusCode = status;
  const text = type.startsWith('text/') || type.endsWith('json') || type.endsWith('xml');
  res.setHeader('Content-Type', type + (text ? '; charset=utf-8' : ''));
  if (text && body.length >= 1024) {
    res.setHeader('Vary', 'Accept-Encoding');
    if (/\bgzip\b/.test(req.headers['accept-encoding'] ?? '')) {
      body = await compress(body);
      res.setHeader('Content-Encoding', 'gzip');
    }
  }
  res.setHeader('Content-Length', body.length);
  res.end(req.method === 'HEAD' ? undefined : body);
}

// Serve only files belonging to the compiled public site.
async function asset(req, res, pathname) {
  if (!pathname.startsWith('/') || pathname.includes('\\') || pathname.includes('\0')) return false;
  const filename = resolve(publicRoot, '.' + pathname);
  const within = relative(publicRoot, filename);
  if (isAbsolute(within) || within === '..' || within.startsWith('..' + sep)) return false;
  const type = types[extname(filename).toLowerCase()];
  if (!type) return false;
  let info;
  try {
    info = await stat(filename);
  } catch (err) {
    if (['ENOENT', 'ENOTDIR'].includes(err.code)) return false;
    throw err;
  }
  if (!info.isFile()) return false;
  const etag = 'W/"' + info.size + '-' + Math.trunc(info.mtimeMs) + '"';
  res.setHeader('ETag', etag);
  if (req.headers['if-none-match'] === etag) {
    res.writeHead(304).end();
  } else {
    await send(req, res, type, await readFile(filename));
  }
  return true;
}

/** @param {{ port?: number, configFile?: string, now?: Date, siteUrl?: string, enableMetaPixel?: boolean }} [options] */
export async function startPreview({ port = 4200, configFile = configPath, now, siteUrl, enableMetaPixel = false } = {}) {
  const server = createServer(async (req, res) => {
    try {
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      if (!['GET', 'HEAD'].includes(req.method)) {
        res.setHeader('Allow', 'GET, HEAD');
        return await send(req, res, 'text/plain', 'Método no admitido.', 405);
      }
      const url = new URL(req.url, 'http://localhost');
      let pathname;
      try {
        pathname = decodeURIComponent(url.pathname);
      } catch {
        return await send(req, res, 'text/plain', 'Ruta no válida.', 400);
      }
      const path = pathname.replace(/(?:\/index\.html|\/+)+$/, '') || '/';
      const campaign = campaigns.find(page => page.path === (campaignRedirects.get(path) ?? path));
      if (campaign && pathname !== campaign.path) {
        res.writeHead(308, { Location: campaign.path + url.search }).end();
        return;
      }
      if (campaign || ['/robots.txt', '/sitemap.xml', '/config/palatium.json'].includes(pathname)) {
        const config = JSON.parse(await readFile(configFile, 'utf8'));
        const origin = siteOrigin(siteUrl ?? config.siteUrl);
        if (campaign) {
          res.setHeader('Content-Language', 'es-PE');
          return await send(req, res, 'text/html', renderPage(campaign, config, {
            now: now ?? new Date(), siteUrl: origin, enableMetaPixel,
          }));
        }
        if (pathname === '/config/palatium.json') return await send(req, res, 'application/json', JSON.stringify(config));
        if (pathname === '/robots.txt') return await send(req, res, 'text/plain', robots(origin));
        if (origin) return await send(req, res, 'application/xml', sitemap(campaigns, origin));
      } else if (await asset(req, res, pathname)) return;
      await send(req, res, 'text/plain', 'Página no encontrada.', 404);
    } catch (err) {
      console.error(err);
      if (!res.headersSent) await send(req, res, 'text/plain', 'No se pudo cargar la página.', 500);
      else res.end();
    }
  });
  await new Promise((done, fail) => {
    server.once('error', fail);
    server.listen(port, 'localhost', () => {
      server.off('error', fail);
      done();
    });
  });
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = await startPreview();
  console.log('PALATIUM · http://localhost:' + server.address().port + '/');
}
