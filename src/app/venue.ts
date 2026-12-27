import { campaignParams } from './campaigns';

export type Campaign = 'barra' | 'box' | 'eventos' | 'viernes';

export interface VenueEvent {
  confirmed: boolean;
  title: string;
  theme?: string;
  date: string;
  starts: string;
  ends: string | null;
  description: string;
  toast?: string;
  entry: string;
  image: string;
  imageAlt?: string;
}

export interface VenueConfig {
  siteUrl?: string | null;
  metaPixelId?: string | null;
  phone: string;
  city: string;
  address: string | null;
  mapUrl: string | null;
  mapEmbedUrl?: string | null;
  hoursText: string;
  box: { capacity: number; inclusions: string; conditions: string };
  menu: { category: string; name: string; price: number | null; confirmed: boolean }[];
  menuNote: string;
  events: VenueEvent[];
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

const dateFormat = new Intl.DateTimeFormat('es-PE', {
  timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
});

export function formatDate(value: string): string {
  return dateFormat.format(new Date(value + 'T12:00:00Z')).replace(',', '');
}

export function endDate(firstDay: string, opens: string, closes: string): string {
  return opens > closes ? shiftDay(firstDay, 1) : firstDay;
}

export function currentEvent(config: Pick<VenueConfig, 'events'>, now = new Date(), campaign: Campaign = 'eventos'): VenueEvent | null {
  if (campaign !== 'eventos' && campaign !== 'viernes') return null;
  const current = limaNow(now);
  const eligible = config.events.filter(event => {
    if (event.confirmed !== true || !event.title?.trim() || !isDate(event.date) || !isTime(event.starts)) return false;
    if (campaign === 'viernes' && new Date(event.date + 'T12:00:00Z').getUTCDay() !== 5) return false;
    if (event.ends === null) return event.date >= current.date;
    if (!isTime(event.ends) || event.starts === event.ends) return false;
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
