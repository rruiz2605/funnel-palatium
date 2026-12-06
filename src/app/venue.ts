import { campaignParams } from './campaigns';

export type Campaign = 'barra' | 'box' | 'viernes';
export type Room = 'salon' | 'box';

export interface Hours {
  days: number[];
  opens: string;
  closes: string;
}

export interface VenueEvent {
  confirmed: boolean;
  title: string;
  date: string;
  starts: string;
  ends: string;
  description: string;
  entry: string;
  image: string;
}

export interface VenueConfig {
  phone: string;
  city: string;
  address: string | null;
  mapUrl: string | null;
  usualDays: number[];
  hours: Hours[];
  hoursText: string;
  box: { capacity: number; inclusions: string; conditions: string };
  entryConditions: string;
  menu: { category: string; name: string; price: number | null; confirmed: boolean }[];
  menuNote: string;
  events: VenueEvent[];
}

export async function loadVenue(): Promise<VenueConfig> {
  const response = await fetch('/config/palatium.json', { cache: 'no-cache' });
  if (!response.ok) throw new Error('No se pudo cargar la configuración del local.');
  return response.json();
}

const clock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

export function limaNow(now = new Date()) {
  const parts = clock.formatToParts(now);
  const part = (name: Intl.DateTimeFormatPartTypes) => parts.find(p => p.type === name)!.value;
  return { date: `${part('year')}-${part('month')}-${part('day')}`, time: `${part('hour')}:${part('minute')}` };
}

export function isDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T12:00:00Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().startsWith(value + 'T');
}

export function isTime(value: string): boolean {
  return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function shiftDay(value: string, offset: number): string {
  const date = new Date(value + 'T12:00:00Z');
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export function weekday(date: string): number {
  return new Date(date + 'T12:00:00Z').getUTCDay();
}

const dateFormat = new Intl.DateTimeFormat('es-PE', {
  timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
});

export function formatDate(value: string): string {
  return dateFormat.format(new Date(value + 'T12:00:00Z'));
}

export function formatTime(value: string): string {
  const [hour, minute] = value.split(':').map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'a. m.' : 'p. m.'}`;
}

export function endDate(firstDay: string, opens: string, closes: string): string {
  return opens > closes ? shiftDay(firstDay, 1) : firstDay;
}

export function currentEvent(config: VenueConfig, now = new Date()): VenueEvent | null {
  const current = limaNow(now);
  const eligible = config.events.filter(event => {
    if (event.confirmed !== true || !event.title?.trim() || !isDate(event.date) || weekday(event.date) !== 5 ||
        !isTime(event.starts) || !isTime(event.ends) || event.starts === event.ends) return false;
    return endDate(event.date, event.starts, event.ends) + event.ends > current.date + current.time;
  });
  return eligible.sort((a, b) => (a.date + a.starts).localeCompare(b.date + b.starts))[0] ?? null;
}

export function track(name: 'visit' | 'booking_start' | 'whatsapp_click', campaign: Campaign): void {
  const event = { name, campaign, timestamp: new Date().toISOString(), params: campaignParams() };
  try {
    const previous = JSON.parse(sessionStorage.getItem('palatium.events') ?? '[]');
    const recent = Array.isArray(previous) ? previous.slice(-99) : [];
    sessionStorage.setItem('palatium.events', JSON.stringify([...recent, event]));
  } catch {
    // La solicitud también funciona cuando el navegador bloquea el almacenamiento.
  }
  window.dispatchEvent(new CustomEvent('palatium:analytics', { detail: event }));
}
