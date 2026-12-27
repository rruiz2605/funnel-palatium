import { describe, expect, it } from 'vitest';
import { campaignAt, campaignHref } from './campaigns';

describe('Entradas de campaña', () => {
  it('acepta enlaces directos y barras finales', () => {
    expect(campaignAt('/').id).toBe('barra');
    expect(campaignAt('/box/').id).toBe('box');
    expect(campaignAt('/eventos').id).toBe('eventos');
    expect(campaignAt('/eventos/').id).toBe('eventos');
    expect(campaignAt('/viernes').id).toBe('viernes');
    expect(campaignAt('/viernes/').id).toBe('viernes');
  });

  it('conserva la atribución de un anuncio al cambiar de plan', () => {
    const url = new URL(campaignHref('/box', '?utm_campaign=dos+copas&fbclid=anuncio&otro=1'), 'http://localhost');
    expect(url.pathname).toBe('/box');
    expect(url.searchParams.get('utm_campaign')).toBe('dos copas');
    expect(url.searchParams.get('fbclid')).toBe('anuncio');
    expect(url.searchParams.has('otro')).toBe(false);
  });
});
