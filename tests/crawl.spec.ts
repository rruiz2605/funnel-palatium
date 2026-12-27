import { expect, siteUrl, test } from './preview';

test.use({ javaScriptEnabled: false });

test('cada entrada entrega contenido y metadatos propios con JavaScript desactivado', async ({ page }) => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const [path, heading] of [
    ['/', 'Nos vemos en la barra'],
    ['/box', 'Una mesa para los tuyos'],
    ['/eventos', 'Eventos en Palatium'],
  ]) {
    const response = await page.goto(path + '?utm_source=facebook');
    expect(response?.status()).toBe(200);
    expect(response?.headers()['content-type']).toContain('text/html');
    const headline = page.locator('h1');
    await expect(headline).toHaveCount(1);
    expect((await headline.innerText()).replace(/\s+/g, ' ')).toContain(heading);
    titles.add(await page.title());
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description?.trim()).toBeTruthy();
    descriptions.add(description!);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', new URL(path, siteUrl).href);
    await expect(page.locator('#ambientes h2')).toBeVisible();
    await expect(page.locator('#carta h2')).toBeVisible();
    await expect(page.locator('#ubicacion h2')).toBeVisible();
    await expect(page.locator('#solicitud a[data-whatsapp]')).toBeVisible();
    const links = await page.locator('.campaign-nav a').evaluateAll(nodes =>
      nodes.map(node => new URL((node as HTMLAnchorElement).href).pathname));
    expect(links.sort()).toEqual(['/', '/box', '/eventos']);
    await expect(page.locator('a[href^="/viernes"]')).toHaveCount(0);
    await expect(page.locator('.scene-progress a')).toHaveCount(3);
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
    await expect(page.locator('.hero-img')).toHaveAttribute('alt', /\S/);
  }
  expect(titles.size).toBe(3);
  expect(descriptions.size).toBe(3);
});

test('el contenido comercial vigente se lee en el HTML de la fiesta', async ({ page, configure }) => {
  const event = {
    confirmed: true, title: 'Fiesta de Ica', description: 'Brindis con música en vivo',
    date: '2030-04-10', starts: '20:00', ends: '02:00',
    image: '/media/hero-eventos.webp', entry: 'Entrada con reserva',
  };
  await configure({
    menu: [{ category: 'Piqueos', name: 'Piqueo de la casa', price: 24.5, confirmed: true }],
    events: [event],
  });
  await page.goto('/eventos');
  await expect(page.locator('h1')).toHaveText(event.title);
  await expect(page.locator('.hero-desc')).toHaveText(event.description);
  await expect(page.locator('.event-date time')).toHaveAttribute('datetime', event.date);
  await expect(page.locator('.event-date')).toContainText('miércoles 10 de abril de 2030');
  await expect(page.locator('.event-date')).toContainText('8:00 p. m. – 2:00 a. m.');
  await expect(page.locator('#ubicacion')).toContainText(event.entry);
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', /Fiesta de Ica/);
  await expect(page.locator('#carta')).toContainText('Piqueo de la casa');
  await expect(page.locator('#carta')).toContainText(/S\/\s*24[.,]5/);
  await configure({ events: [{ ...event, date: '2030-03-29' }] });
  await page.reload();
  await expect(page.locator('h1')).not.toHaveText(event.title);
  await expect(page.locator('.event-date')).toHaveCount(0);
  await expect(page.locator('[data-whatsapp]').first()).not.toHaveAttribute('href', /Fiesta/);
});

test('viernes abre por enlace directo sin aparecer en la navegación', async ({ page, configure }) => {
  await configure({ events: [{
    confirmed: true, title: 'Fiesta del miércoles', date: '2030-04-10', starts: '22:00', ends: null,
    image: '/media/fiesta-fin-de-ano.webp', description: 'Brindis de prueba', entry: 'Solo adultos',
  }] });
  const query = '?utm_source=facebook&fbclid=123';
  for (const path of ['/viernes', '/viernes/', '/viernes/index.html']) {
    const response = await page.goto(path + query);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveURL('/viernes' + query);
    await expect(page.locator('h1')).toHaveText('El viernes se baila.');
  }
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', siteUrl + '/viernes');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.locator('a[href^="/viernes"]')).toHaveCount(0);
  await expect(page.locator('.scene-count')).toHaveCount(0);
  await expect(page.locator('.primary-action')).toContainText('Consultar mesa para el viernes');
  await expect(page.locator('.hero-desc')).toContainText('Descubre nuestras fiestas temáticas');
  await expect(page.locator('.event-date')).toHaveCount(0);
});

test('el rastreador descubre las tres rutas y recibe 404 para una desconocida', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain('Sitemap: ' + siteUrl + '/sitemap.xml');
  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  expect(xml).not.toContain('/viernes');
  for (const path of ['/', '/box', '/eventos']) {
    expect(xml).toContain('<loc>' + new URL(path, siteUrl).href + '</loc>');
  }
  expect((await request.get('/campana-inexistente')).status()).toBe(404);
});
