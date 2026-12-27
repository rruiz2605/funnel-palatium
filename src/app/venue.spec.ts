import { describe, expect, it } from 'vitest';
import { currentEvent, type VenueEvent } from './venue';

const party: VenueEvent = {
  confirmed: true, title: 'Fiesta de Fin de Año', date: '2026-12-30',
  starts: '22:00', ends: null, description: '', entry: '', image: '',
};

describe('Agenda de eventos en Ica', () => {
  it('elige el miércoles confirmado antes del siguiente viernes y descarta datos inválidos', () => {
    const events = [
      { ...party, date: '2027-01-01' },
      { ...party, date: '2026-12-28', confirmed: false },
      { ...party, date: '2026-12-29', ends: '26:00' },
      party,
    ];
    const now = new Date('2026-12-27T15:00Z');
    expect(currentEvent({ events }, now, 'eventos')).toBe(party);
    expect(currentEvent({ events }, now, 'viernes')).toBe(events[0]);
  });

  it('cuando falta el cierre, retira el anuncio al cambiar el día en Lima', () => {
    const config = { events: [party] };
    expect(currentEvent(config, new Date('2026-12-31T04:59Z'))).toBe(party);
    expect(currentEvent(config, new Date('2026-12-31T05:00Z'))).toBeNull();
  });

  it('respeta el cierre confirmado de madrugada', () => {
    const event = { ...party, ends: '03:00' };
    const config = { events: [event] };
    expect(currentEvent(config, new Date('2026-12-31T07:59Z'))).toBe(event);
    expect(currentEvent(config, new Date('2026-12-31T08:00Z'))).toBeNull();
  });
});
