import { describe, expect, it } from 'vitest';
import { currentEvent, type VenueConfig, type VenueEvent } from '../app/venue';
import { bookingErrors, inquiryMessage, whatsappLink, type Selection } from './rules';

const config: VenueConfig = {
  phone: '51913921240', city: 'Ica', mapUrl: null, address: null, hoursText: '',
  usualDays: [4, 5, 6, 0], hours: [], box: { capacity: 4, inclusions: '', conditions: '' },
  entryConditions: '', menu: [], menuNote: '', events: [],
};
const now = new Date('2026-12-07T02:30:00Z'); // Domingo a las 21:30 en Ica.
const request: Selection = { room: 'salon', guests: 1, date: '2026-12-06', time: '22:00' };

describe('Consultas por fecha de llegada en Ica', () => {
  it('admite una persona en el salón y entre una y cuatro en el box', () => {
    expect(bookingErrors(request, config, null, now)).toEqual({});
    expect(bookingErrors({ ...request, room: 'box', guests: 4 }, config, null, now)).toEqual({});
    expect(bookingErrors({ ...request, room: 'box', guests: 5 }, config, null, now).guests).toBeTruthy();
    expect(bookingErrors({ ...request, guests: 1.5 }, config, null, now).guests).toBeTruthy();
  });

  it('rechaza fechas inexistentes, días pasados, horas vencidas y días fuera de atención', () => {
    for (const date of ['2026-02-30', '2026-12-05', '2026-12-08']) {
      expect(bookingErrors({ ...request, date }, config, null, now).date).toBeTruthy();
    }
    expect(bookingErrors({ ...request, time: '21:29' }, config, null, now).time).toBeTruthy();
  });

  it('aplica un turno de domingo a lunes y excluye la hora exacta de cierre', () => {
    const hours = { ...config, hours: [{ days: [0], opens: '20:00', closes: '03:00' }] };
    const monday = { ...request, date: '2026-12-07', time: '02:59' };
    expect(bookingErrors(monday, hours, null, now)).toEqual({});
    expect(bookingErrors({ ...monday, time: '03:00' }, hours, null, now).time).toBeTruthy();
  });

  const party: VenueEvent = {
    confirmed: true, title: 'Noche de prueba', date: '2026-12-11', starts: '21:00', ends: '02:00',
    description: '', entry: '', image: '',
  };

  it('muestra la próxima fiesta de viernes aunque haya otra confirmada el sábado anterior', () => {
    const saturday = { ...party, date: '2026-12-12', title: 'Fiesta del sábado' };
    const friday = { ...party, date: '2026-12-18' };
    expect(currentEvent({ ...config, events: [saturday] }, now)).toBeNull();
    expect(currentEvent({ ...config, events: [saturday, friday] }, now)).toEqual(friday);
  });

  it('publica solo eventos confirmados y los retira al cierre en Lima', () => {
    const withParty = { ...config, events: [party] };
    expect(currentEvent({ ...config, events: [{ ...party, confirmed: false }] }, now)).toBeNull();
    expect(currentEvent(withParty, new Date('2026-12-12T06:59Z'))).toEqual(party);
    expect(currentEvent(withParty, new Date('2026-12-12T07:00Z'))).toBeNull();
  });

  it('valida la franja de la fiesta y distingue su madrugada de otras visitas', () => {
    expect(bookingErrors({ ...request, date: party.date, time: '19:00' }, config, party, now).time).toBeTruthy();
    const dawn = { ...request, date: '2026-12-12', time: '01:15' };
    const msg = inquiryMessage(dawn, 'viernes', party, { utm_campaign: 'Fiesta Ica' });
    expect(msg).toContain(party.title);
    expect(msg).toContain('sábado');
    expect(msg).toContain('1:15 a. m.');
    expect(msg).toContain('Fiesta Ica');
    expect(inquiryMessage(request, 'viernes', party, {})).not.toContain(party.title);
    const url = new URL(whatsappLink(config.phone, msg)!);
    expect(url.pathname).toBe('/51913921240');
    expect(url.searchParams.get('text')).toBe(msg);
    expect(whatsappLink('913 921 240', msg)).toBe(url.href);
    expect(whatsappLink('', msg)).toBeNull();
  });
});
