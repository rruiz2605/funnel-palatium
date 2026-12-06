import { campaigns } from '../app/campaigns';
import {
  endDate, formatDate, formatTime, isDate, isTime, limaNow, shiftDay, weekday,
  type Campaign, type Room, type VenueConfig, type VenueEvent,
} from '../app/venue';

export interface Selection {
  room: Room;
  guests: number;
  date: string;
  time: string;
}

export type BookingErrors = Partial<Record<'date' | 'time' | 'guests', string>>;
type Window = { start: string; end: string };

function arrivalWindow(date: string, opens: string, closes: string): Window {
  return { start: date + opens, end: endDate(date, opens, closes) + closes };
}

export function eventForArrival({ date, time }: Selection, event: VenueEvent | null): VenueEvent | null {
  if (!event || !isDate(date)) return null;
  const range = arrivalWindow(event.date, event.starts, event.ends);
  const firstMinute = date + (time || '00:00');
  const lastMinute = date + (time || '23:59');
  return firstMinute < range.end && lastMinute >= range.start ? event : null;
}

function visitWindows(date: string, config: VenueConfig, event: VenueEvent | null): Window[] {
  const start = date + '00:00';
  const tomorrow = shiftDay(date, 1) + '00:00';
  const windows: Window[] = [];
  if (event) {
    const party = arrivalWindow(event.date, event.starts, event.ends);
    if (date === event.date) return [party];
    if (party.end > start && party.start < tomorrow) windows.push(party);
  }
  if (!config.hours.length && config.usualDays.includes(weekday(date))) {
    windows.push({ start, end: tomorrow });
  }
  for (const evening of [shiftDay(date, -1), date]) {
    for (const hours of config.hours) {
      if (!hours.days.includes(weekday(evening)) || !isTime(hours.opens) ||
          !isTime(hours.closes) || hours.opens === hours.closes) continue;
      const window = arrivalWindow(evening, hours.opens, hours.closes);
      if (window.end > start && window.start < tomorrow) windows.push(window);
    }
  }
  return windows;
}

export function bookingErrors(
  selection: Selection, config: VenueConfig, event: VenueEvent | null, now = new Date(),
): BookingErrors {
  const errors: BookingErrors = {};
  const { date, time, guests, room } = selection;
  const current = limaNow(now);
  if (!Number.isSafeInteger(guests) || guests < 1) {
    errors.guests = 'Indica un número entero de al menos una persona.';
  } else if (room === 'box' && guests > config.box.capacity) {
    errors.guests = `El box admite hasta ${config.box.capacity} personas. Puedes elegir el salón para un grupo mayor.`;
  }
  if (!isTime(time)) errors.time = 'Elige una hora aproximada de llegada.';
  if (!isDate(date)) {
    errors.date = 'Elige una fecha de llegada válida.';
  } else if (date < current.date) {
    errors.date = 'La fecha ya pasó en Ica. Elige hoy u otro día.';
  } else {
    const windows = visitWindows(date, config, event);
    if (!windows.length) errors.date = 'Elige un día de atención del local.';
    else if (isTime(time)) {
      const arrival = date + time;
      if (arrival <= current.date + current.time) {
        errors.time = 'Esa hora ya pasó en Ica. Elige una hora posterior.';
      } else if (!windows.some(window => arrival >= window.start && arrival < window.end)) {
        const intervals = windows.map(({ start, end }) => {
          const opens = start < date + '00:00' ? '00:00' : start.slice(10);
          const closes = end.slice(0, 10) > date ? 'medianoche' : formatTime(end.slice(10));
          return `desde las ${formatTime(opens)} hasta ${closes}`;
        });
        errors.time = `Para esa fecha, el horario de llegada es ${intervals.join(' o ')}.`;
      }
    }
  }
  return errors;
}

export function inquiryMessage(
  selection: Selection, campaign: Campaign, event: VenueEvent | null, params: Record<string, string>,
): string {
  const { room, guests, date, time } = selection;
  const venue = room === 'box' ? 'el box privado' : 'una mesa en el salón';
  const group = guests === 1 ? 'una persona' : `${guests} personas`;
  const arrival = guests === 1 ? 'Llegaría' : 'Llegaríamos';
  const party = eventForArrival(selection, event);
  const occasion = party ? ` para «${party.title}»` : '';
  const message = `Hola, quisiera consultar ${venue} para ${group}. ${arrival}${occasion} el ${formatDate(date)} a las ${formatTime(time)}`;
  const headline = campaigns.find(page => page.id === campaign)?.headline.join(' ').replace(/\.$/, '');
  const origin = [headline, params['utm_campaign'], params['utm_source']].filter(Boolean).join(' · ');
  return `${message} ¿Tienen disponibilidad?\n\nReferencia: ${origin}`;
}

export function whatsappLink(phone: string, message: string): string | null {
  const digits = String(phone ?? '').replace(/[\s+().-]/g, '');
  const number = /^9\d{8}$/.test(digits) ? '51' + digits : digits;
  if (!/^[1-9]\d{7,14}$/.test(number)) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
