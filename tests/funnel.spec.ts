import { expect, test, type Page } from '@playwright/test';

const friday = '2030-04-05';
const testEvent = {
  confirmed: true,
  title: 'Brindis de prueba',
  date: friday,
  starts: '20:00',
  ends: '02:00',
  description: 'Música en vivo de prueba',
  entry: 'Ingreso con entrada de prueba',
  image: '/media/hero-viernes.webp',
};

async function configure(page: Page, overrides: Record<string, unknown>) {
  await page.route('**/config/palatium.json', async (route) => {
    const response = await route.fetch();
    const original = await response.json();
    await route.fulfill({ response, json: { ...original, ...overrides } });
  });
}

async function fillVisit(page: Page, people = 1, date = friday, time = '22:00') {
  await page.locator('#visit-date').fill(date);
  await page.locator('#visit-time').fill(time);
  await page.locator('#guest-count').fill(String(people));
}

const review = (page: Page) => page.getByRole('button', { name: 'Revisar mi consulta' });
const whatsapp = (page: Page) => page.getByRole('link', { name: 'Consultar por WhatsApp' });

async function message(page: Page) {
  const link = whatsapp(page);
  await expect(link).toBeVisible();
  const url = new URL((await link.getAttribute('href'))!);
  expect(url.origin).toBe('https://wa.me');
  expect(url.pathname).toBe('/51913921240');
  return url.searchParams.get('text') ?? '';
}

test.beforeEach(async ({ page }) => {
  // Thursday, April 4, 20:30 in Lima. It is already Friday in the browser's zone.
  await page.clock.setFixedTime(new Date('2030-04-05T01:30:00Z'));
});

const campaigns = [
  { path: '/', title: /Nos vemos\s+en la barra/i, action: 'Elegir mi mesa' },
  { path: '/box', title: /Una mesa\s+para los tuyos/i, action: 'Consultar el box' },
  { path: '/viernes', title: /El viernes\s+se baila/i, action: 'Consultar mesa para el viernes' },
];

for (const campaign of campaigns) {
  test(`entrada directa, recarga y fotos en ${campaign.path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await configure(page, { events: [] });
    const response = await page.goto(campaign.path);
    expect(response?.status()).toBe(200);
    const headline = page.getByRole('heading', { level: 1 });
    await expect(headline).toHaveText(campaign.title, { useInnerText: true });
    await page.reload();
    await expect(headline).toHaveText(campaign.title, { useInnerText: true });
    await expect(headline).toBeInViewport();
    const heroAction = page.locator('.primary-action[href$="#solicitud"]').filter({ hasText: campaign.action });
    await expect(heroAction).toBeInViewport({ ratio: 1 });
    await heroAction.click();
    await expect(page).toHaveURL(new RegExp(`${campaign.path}#solicitud$`));
    await expect(page.locator('#visit-date')).toBeInViewport();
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

test('la carta y el mapa se activan con datos confirmados de configuración', async ({ page }) => {
  const mapUrl = 'https://maps.example.test/palatium';
  await configure(page, {
    address: 'Dirección de prueba en Ica', mapUrl,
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

test('salón para una persona, edición y regreso de WhatsApp con atribución', async ({ page, context }) => {
  // Intercept the initial request as well as navigation from a new tab.
  await context.route('https://wa.me/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<title>WhatsApp simulado</title>' }));
  await page.goto('/?utm_source=facebook&utm_campaign=barra_ica');
  await expect(page.locator('input[value=salon]')).toBeChecked();
  await fillVisit(page);
  await review(page).click();
  const original = await message(page);
  expect(original).toMatch(/salón/i);
  expect(original).toMatch(/(?:1|una) persona/i);
  expect(original).toMatch(/abril/i);
  expect(original).toContain('barra_ica');
  await page.getByRole('button', { name: 'Editar selección' }).click();
  await page.locator('#visit-time').fill('23:00');
  await review(page).click();
  const edited = await message(page);
  expect(edited).not.toBe(original);
  const [request] = await Promise.all([
    context.waitForEvent('request', (req) => new URL(req.url()).hostname === 'wa.me'),
    whatsapp(page).click(),
  ]);
  expect(new URL(request.url()).searchParams.get('text')).toBe(edited);
  await expect.poll(() => context.pages().some((tab) => tab.url().startsWith('https://wa.me/'))).toBe(true);
  const external = context.pages().find((tab) => tab.url().startsWith('https://wa.me/'))!;
  if (external === page) {
    await page.goBack();
  } else {
    await external.close();
  }
  expect(await message(page)).toBe(edited);
  const events = await page.evaluate(() => JSON.parse(sessionStorage.getItem('palatium.events') ?? '[]'));
  for (const name of ['visit', 'booking_start', 'whatsapp_click']) {
    expect(events).toEqual(expect.arrayContaining([expect.objectContaining({ name, campaign: 'barra' })]));
  }
  expect(JSON.stringify(events)).toContain('barra_ica');
});

test('el box admite cuatro, bloquea cinco y permite cambiar de ambiente', async ({ page }) => {
  await page.goto('/box?utm_source=facebook');
  await expect(page.locator('input[value=box]')).toBeChecked();
  await expect(page.locator('#guest-count')).toHaveValue('4');
  await fillVisit(page, 5);
  await review(page).click();
  await expect(whatsapp(page)).toHaveCount(0);
  await expect(page.locator('#guest-count')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#guests-error')).toContainText(/4|cuatro/);
  await page.locator('#guest-count').fill('4');
  await review(page).click();
  expect(await message(page)).toMatch(/box/i);
  expect(await message(page)).toMatch(/(?:4|cuatro) personas/i);
  await page.getByRole('button', { name: 'Editar selección' }).click();
  await page.locator('label').filter({ has: page.locator('input[value=salon]') }).click();
  await page.locator('#guest-count').fill('5');
  await review(page).click();
  expect(await message(page)).toMatch(/salón/i);
  expect(new URL(page.url()).pathname).toBe('/box');
  expect(new URL(page.url()).searchParams.get('utm_source')).toBe('facebook');
});

test('la fecha y la hora mínimas corresponden a Lima', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#visit-date')).toHaveAttribute('min', '2030-04-04');
  await fillVisit(page, 2, '2030-04-03');
  await review(page).click();
  await expect(whatsapp(page)).toHaveCount(0);
  await expect(page.locator('#visit-date')).toHaveAttribute('aria-invalid', 'true');
  await fillVisit(page, 2, '2030-04-04', '19:00');
  await review(page).click();
  await expect(whatsapp(page)).toHaveCount(0);
  await expect(page.locator('#visit-time')).toHaveAttribute('aria-invalid', 'true');
  await page.locator('#visit-time').fill('22:00');
  await review(page).click();
  expect(await message(page)).toMatch(/jueves/i);
});

test('una apertura que cruza medianoche usa la fecha real de llegada', async ({ page }) => {
  await configure(page, { hours: [{ days: [0], opens: '20:00', closes: '03:00' }] });
  await page.goto('/');
  await fillVisit(page, 2, '2030-04-08', '04:00'); // Monday, after Sunday's closing time
  await review(page).click();
  await expect(whatsapp(page)).toHaveCount(0);
  await page.locator('#visit-time').fill('01:00');
  await review(page).click();
  expect(await message(page)).toMatch(/lunes/i);
});

test('viernes confirmado muestra el anuncio y precarga la fecha', async ({ page }) => {
  await configure(page, { events: [testEvent] });
  await page.goto('/viernes');
  await expect(page.getByText(testEvent.title, { exact: false }).first()).toBeVisible();
  await expect(page.getByText(testEvent.description, { exact: false }).first()).toBeVisible();
  await expect(page.locator('#visit-date')).toHaveValue(friday);
  await page.locator('#visit-time').fill('22:00');
  await page.locator('#guest-count').fill('2');
  await review(page).click();
  expect(await message(page)).toContain(testEvent.title);
});

test('un viernes vencido permite preparar otra visita', async ({ page }) => {
  await configure(page, { events: [{ ...testEvent, date: '2030-03-29' }] });
  await page.goto('/viernes');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/El viernes\s+se baila/i, { useInnerText: true });
  await expect(page.getByText(testEvent.title)).toHaveCount(0);
  await fillVisit(page);
  await review(page).click();
  expect(await message(page)).not.toContain(testEvent.title);
});

test('sin teléfono se puede copiar la consulta con los acentos', async ({ page, context }) => {
  await configure(page, { phone: '' });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await fillVisit(page);
  await review(page).click();
  await expect(whatsapp(page)).toHaveCount(0);
  await page.getByRole('button', { name: 'Copiar mensaje' }).click();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toMatch(/salón/i);
  expect(copied).toMatch(/abril/i);
  expect(copied).toMatch(/disponibilidad/i);
});
