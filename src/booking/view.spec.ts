import { describe, expect, it } from 'vitest';
import { reservationUrl } from './view';

describe('Reserva por WhatsApp', () => {
  it('usa el mismo mensaje y número para ambos formatos peruanos', () => {
    const national = reservationUrl('913 921 240');
    expect(national).toBe(reservationUrl('+51 913 921 240'));
    const url = new URL(national!);
    expect(url.origin + url.pathname).toBe('https://wa.me/51913921240');
    expect(url.searchParams.get('text')).toBe('Hola quiero reservar una mesa en Palatium');
  });

  it('ignora el teléfono vacío o inválido', () => {
    expect(reservationUrl('')).toBeNull();
    expect(reservationUrl('contacto')).toBeNull();
  });
});
