import { fileURLToPath } from 'node:url';

export const projectRoot = fileURLToPath(new URL('../', import.meta.url));
export const outputRoot = fileURLToPath(new URL('../dist/palatium/', import.meta.url));
export const publicRoot = fileURLToPath(new URL('../dist/palatium/browser/', import.meta.url));
export const configPath = fileURLToPath(new URL('../public/config/palatium.json', import.meta.url));
export const campaignRedirects = new Map([['/viernes', '/eventos']]);

/** The public origin is supplied by the owner when a domain is available. */
export function siteOrigin(value) {
  if (!value) return undefined;
  const url = new URL(value);
  if (!['https:', 'http:'].includes(url.protocol) || url.pathname !== '/' ||
      url.username || url.password || url.search || url.hash) {
    throw new Error('siteUrl debe ser el origen HTTP o HTTPS del dominio, sin ruta ni parámetros.');
  }
  return url.origin;
}

export function robots(origin) {
  return 'User-agent: *\nAllow: /\n' + (origin ? 'Sitemap: ' + origin + '/sitemap.xml\n' : '');
}

export function sitemap(pages, origin) {
  const links = pages.map(page => '  <url><loc>' + new URL(page.path, origin).href.replaceAll('&', '&amp;') + '</loc></url>');
  return '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + links.join('\n') + '\n</urlset>\n';
}
