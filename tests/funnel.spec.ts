import { expect, now, test } from './preview';

const testEvent = {
  confirmed: true,
  title: 'Fiesta de Fin de Año',
  theme: 'Noche dorada',
  date: '2037-12-30',
  starts: '22:00',
  ends: null,
  description: 'Invítale un trago a una de nuestras anfitrionas y brinden por el nuevo año.',
  toast: 'Por la suerte de conocerte hoy.',
  entry: 'Consulta las condiciones de ingreso.',
  image: '/media/fiesta-fin-de-ano.webp',
};

test.beforeEach(async ({ page }) => {
  // Thursday, April 4, 20:30 in Lima. It is already Friday in the browser's zone.
  await page.clock.setFixedTime(now);
});

const campaigns = [
  { path: '/', title: /Nos vemos\s+en la barra/i, action: 'Realizar una reserva' },
  { path: '/box', title: /Una mesa\s+para los tuyos/i, action: 'Consultar el box' },
  { path: '/eventos', title: /Eventos en\s+Palatium/i, action: 'Reservar mi mesa' },
  { path: '/viernes', title: /El viernes\s+se baila/i, action: 'Consultar mesa para el viernes' },
];

for (const campaign of campaigns) {
  test(`entrada directa, recarga y fotos en ${campaign.path}`, async ({ page, configure }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await configure({ events: [] });
    const response = await page.goto(campaign.path);
    expect(response?.status()).toBe(200);
    const headline = page.getByRole('heading', { level: 1 });
    await expect(headline).toHaveText(campaign.title, { useInnerText: true });
    await page.reload();
    await expect(headline).toHaveText(campaign.title, { useInnerText: true });
    await expect(headline).toBeInViewport();
    const heroAction = page.locator('.primary-action[data-whatsapp]').filter({ hasText: campaign.action });
    await expect(heroAction).toBeInViewport({ ratio: 1 });
    await expect(heroAction).toHaveAttribute('href', /^https:\/\/wa\.me\//);
    const images = page.locator('img:visible');
    expect(await images.count()).toBeGreaterThan(1);
    for (const img of await images.all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el: HTMLImageElement) =>
        el.complete && el.naturalWidth > 0)).toBe(true);
    }
    expect(await page.evaluate(() =>
      document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test('la fiesta destaca la invitación y los dos botones consultan la misma fecha', async ({ page, configure }) => {
  await configure({ events: [testEvent] });
  await page.goto('/eventos?utm_campaign=dorada');
  await expect(page.locator('.hero-kicker')).toHaveText(testEvent.theme);
  await expect(page.locator('h1')).toHaveText(testEvent.title);
  await expect(page.locator('.event-date')).toContainText('10:00 p. m.');
  await expect(page.locator('.event-date')).not.toContainText('null');
  await expect(page.locator('.primary-action')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.hero-img')).toHaveAttribute('src', testEvent.image);
  await expect(page.locator('#solicitud h2')).toContainText(testEvent.toast);
  await page.locator('.invitation a').click();
  await expect(page.locator('#carta h2')).toBeInViewport();
  await expect(page.locator('#carta .menu-row').first()).toContainText('Copa de invitación');
  await expect(page.locator('#carta')).toContainText('Se cobra aparte');
  const buttons = page.locator('[data-whatsapp]');
  await expect(buttons).toHaveCount(2);
  for (const button of await buttons.all()) {
    const url = new URL((await button.getAttribute('href'))!);
    expect(url.searchParams.get('text')).toContain('Fiesta de Fin de Año del miércoles 30 de diciembre de 2037');
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  const visits = await page.evaluate(() => JSON.parse(sessionStorage.getItem('palatium.events') ?? '[]'));
  expect(visits).toContainEqual(expect.objectContaining({
    name: 'visit', campaign: 'eventos', params: { utm_campaign: 'dorada' },
  }));
});

test('los enlaces de campaña mantienen los parámetros del anuncio', async ({ page }) => {
  await page.goto('/?utm_source=facebook&utm_campaign=visita_ica');
  const box = page.locator('.campaign-nav a').filter({ hasText: /box/i });
  await box.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(campaigns[1].title, { useInnerText: true });
  const url = new URL(page.url());
  expect(url.pathname).toBe('/box');
  expect(url.searchParams.get('utm_campaign')).toBe('visita_ica');
  expect(url.searchParams.get('utm_source')).toBe('facebook');
});

test('la carta y el mapa se activan con datos confirmados de configuración', async ({ page, configure }) => {
  const mapUrl = 'https://maps.example.test/palatium';
  await configure({
    address: 'Dirección de prueba en Ica', mapUrl, mapEmbedUrl: null,
    menu: [
      { category: 'Piqueos', name: 'Piqueo de prueba', price: 24.5, confirmed: true },
      { category: 'Piqueos', name: 'Producto sin confirmar', price: 15, confirmed: false },
    ],
  });
  await page.goto('/');
  await expect(page.getByText('Piqueo de prueba')).toBeVisible();
  await expect(page.getByText(/S\/\s*24[.,]5/)).toBeVisible();
  await expect(page.getByText('Producto sin confirmar')).toHaveCount(0);
  await expect(page.getByText('Dirección de prueba en Ica')).toBeVisible();
  await expect(page.getByRole('link', { name: /Cómo llegar/i })).toHaveAttribute('href', mapUrl);
});

test('la navegación permite leer la carta, localizar el bar y visitar solo', async ({ page, isMobile }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: isMobile ? 'Navegación móvil' : 'Navegación principal' });
  if (isMobile) {
    const toggle = page.getByRole('button', { name: 'Abrir menú' });
    await toggle.click();
    await expect(page.getByRole('button', { name: 'Cerrar menú' })).toHaveAttribute('aria-expanded', 'true');
  }
  await nav.getByRole('link', { name: 'La carta' }).click();
  await expect(page.locator('#carta h2')).toBeInViewport();
  if (isMobile) await page.getByRole('button', { name: 'Abrir menú' }).click();
  await nav.getByRole('link', { name: 'Ubicación' }).click();
  await expect(page.locator('#ubicacion h2')).toBeInViewport();
  await page.locator('summary').filter({ hasText: '¿Puedo ir solo?' }).click();
  await expect(page.getByText(/si ambos lo desean/i)).toBeVisible();
});

test('los dos botones abren WhatsApp con el mensaje exacto y conservan la atribución local', async ({ page, context }) => {
  await context.route('https://wa.me/**', route =>
    route.fulfill({ contentType: 'text/html', body: '<title>WhatsApp simulado</title>' }));
  await page.goto('/?utm_source=facebook&utm_campaign=barra_ica');

  await expect(page.locator('form')).toHaveCount(0);
  const header = page.locator('.primary-action');
  const section = page.locator('#solicitud');
  await expect(section.getByRole('heading')).toHaveText('Quiero reservar mi mesa');
  for (const button of [header, section.getByRole('link', { name: 'Realizar una reserva' })]) {
    await expect(button.locator('svg')).toBeVisible();
    const popupPromise = page.waitForEvent('popup');
    await button.click();
    const popup = await popupPromise;
    await popup.waitForLoadState();
    const href = new URL(popup.url());
    expect(href.origin + href.pathname).toBe('https://wa.me/51913921240');
    expect(href.searchParams.get('text')).toBe('Hola quiero reservar una mesa en Palatium');
    await popup.close();
  }
  const events = await page.evaluate(() => JSON.parse(sessionStorage.getItem('palatium.events') ?? '[]'));
  expect(events.filter((event: { name: string }) => event.name === 'whatsapp_click')).toEqual(
    Array(2).fill(expect.objectContaining({
      campaign: 'barra', params: { utm_source: 'facebook', utm_campaign: 'barra_ica' },
    })),
  );
});

test('Más información lleva a los ambientes y la ubicación tiene mapa y horario', async ({ page }) => {
  await page.route('https://www.google.com/maps/embed?**', route =>
    route.fulfill({ contentType: 'text/html', body: '<p>Mapa de prueba</p>' }));
  await page.goto('/');
  const discover = page.getByRole('link', { name: 'Más información' });
  await expect(discover).toBeInViewport({ ratio: 1 });
  await discover.click();
  await expect(page).toHaveURL(/#ambientes$/);
  const visit = page.locator('#ubicacion');
  await expect(visit).toContainText('Urb. San Miguel, calle Luis Medina 176 (esquina con Sérvulo Gutiérrez), a la altura del hospital Augusto Hernández (espalda del grifo Repsol), a una cuadra del estadio Picasso Peralta');
  await expect(visit.getByText('Atendemos a partir de las 10:00 pm', { exact: true })).toBeVisible();
  await expect(visit.getByRole('link', { name: 'Cómo llegar' })).toHaveAttribute('href', 'https://maps.app.goo.gl/f164Lj5xDvrFVZzM8');
  const map = visit.locator('iframe[title="Mapa de ubicación de PALATIUM"]');
  await expect(map).toHaveAttribute('loading', 'lazy');
  await expect(map).toHaveAttribute('src', /13042087431822375174/);
  await map.scrollIntoViewIfNeeded();
  await expect(map.contentFrame().getByText('Mapa de prueba')).toBeVisible();
});

test('oculta los enlaces de reserva si el teléfono comercial falta', async ({ page, configure }) => {
  await configure({ phone: '' });
  await page.goto('/');
  await expect(page.locator('a[data-whatsapp]')).toHaveCount(0);
  await expect(page.locator('#solicitud')).toContainText('El contacto por WhatsApp está pendiente.');
});
