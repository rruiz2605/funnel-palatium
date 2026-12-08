import { escapeHtml as h } from '../render/html';
import { icon } from '../render/icon';

const reservationMessage = 'Hola quiero reservar una mesa en Palatium';

export function reservationUrl(phone: string): string | null {
  const digits = String(phone ?? '').replace(/[\s+().-]/g, '');
  const number = /^9\d{8}$/.test(digits) ? '51' + digits : digits;
  if (!/^[1-9]\d{7,14}$/.test(number)) return null;
  return 'https://wa.me/' + number + '?text=' + encodeURIComponent(reservationMessage);
}

export function reservationButton(url: string, label: string, className: string): string {
  return `<a class="${className}" href="${h(url)}" target="_blank" rel="noopener noreferrer" data-whatsapp>${h(label)} ${icon('whatsapp')}</a>`;
}

export function renderBooking(url: string | null): string {
  return `<section id="solicitud" class="reservation section" tabindex="-1" aria-labelledby="reservation-title">
    <div class="wrap reservation-inner">
      <div>
        <h2 id="reservation-title" class="section-title">Quiero reservar <em>mi mesa</em></h2>
        <p>${url ? 'El equipo te confirmará la disponibilidad por WhatsApp.' : 'El contacto por WhatsApp está pendiente.'}</p>
      </div>
      ${url ? reservationButton(url, 'Realizar una reserva', 'reservation-action') : ''}
    </div>
  </section>`;
}
