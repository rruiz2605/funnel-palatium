import { formatDate, type VenueEvent } from '../app/venue';
import { escapeHtml as h } from '../render/html';
import { icon } from '../render/icon';

export function reservationUrl(phone: string, party?: VenueEvent | null): string | null {
  const digits = String(phone ?? '').replace(/[\s+().-]/g, '');
  const number = /^9\d{8}$/.test(digits) ? '51' + digits : digits;
  if (!/^[1-9]\d{7,14}$/.test(number)) return null;
  const reservationMessage = party
    ? `¡Hola, Palatium! Quiero reservar una mesa para la ${party.title} del ${formatDate(party.date)}. ¿Tienen disponibilidad?`
    : 'Hola quiero reservar una mesa en Palatium';
  return 'https://wa.me/' + number + '?text=' + encodeURIComponent(reservationMessage);
}

export function reservationButton(url: string, label: string, className: string): string {
  return `<a class="${className}" href="${h(url)}" target="_blank" rel="noopener noreferrer" data-whatsapp>${h(label)} ${icon('whatsapp')}</a>`;
}

export function renderBooking(url: string | null, toast?: string): string {
  const title = toast
    ? `<p class="eyebrow tag"><span></span>El brindis de la noche</p>
       <h2 id="reservation-title" class="section-title"><em>“${h(toast)}”</em></h2>`
    : '<h2 id="reservation-title" class="section-title">Quiero reservar <em>mi mesa</em></h2>';
  return `<section id="solicitud" class="reservation section${toast ? ' with-toast' : ''}" tabindex="-1" aria-labelledby="reservation-title">
    <div class="wrap reservation-inner">
      <div>
        ${title}
        <p>${url ? 'El equipo te confirmará la disponibilidad por WhatsApp.' : 'El contacto por WhatsApp está pendiente.'}</p>
      </div>
      ${url ? reservationButton(url, 'Realizar una reserva', 'reservation-action') : ''}
    </div>
  </section>`;
}
