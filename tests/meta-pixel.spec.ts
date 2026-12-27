import { expect, test } from './preview';

test.use({ enableMetaPixel: true });

test('envía una vista por página y un evento por cada clic de WhatsApp', async ({ page, context }) => {
  const pixelId = '1213356981119051';
  await context.route('https://connect.facebook.net/**', route => route.fulfill({
    contentType: 'application/javascript',
    body: 'window.pixelEvents = window.fbq.queue.map(args => Array.from(args)); window.fbq.callMethod = (...args) => window.pixelEvents.push(args);',
  }));
  await context.route('https://www.facebook.com/tr?**', route => route.abort());
  await context.route('https://wa.me/**', route =>
    route.fulfill({ contentType: 'text/html', body: '<title>WhatsApp de prueba</title>' }));

  const pixelEvents = () => page.evaluate(() =>
    (window as Window & { pixelEvents: unknown[][] }).pixelEvents);
  const campaigns = [['/', 'barra'], ['/box', 'box'], ['/eventos', 'eventos'], ['/viernes', 'viernes']];
  for (const [path, campaign] of campaigns) {
    const response = await page.goto(path);
    expect(await response?.text()).toContain(
      'https://www.facebook.com/tr?id=' + pixelId + '&amp;ev=PageView&amp;noscript=1',
    );
    const expected = [['init', pixelId], ['track', 'PageView', { campaign }]];
    await expect.poll(pixelEvents).toEqual(expected);

    for (const selector of ['.primary-action', '#solicitud [data-whatsapp]']) {
      const popupPromise = page.waitForEvent('popup');
      await page.locator(selector).click();
      const popup = await popupPromise;
      await popup.waitForLoadState();
      expect(popup.url()).toMatch(/^https:\/\/wa\.me\//);
      await popup.close();
      expected.push(['trackCustom', 'WhatsAppClick', { campaign }]);
      await expect.poll(pixelEvents).toEqual(expected);
    }
  }
});
