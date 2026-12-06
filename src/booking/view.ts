import { whatsappLink } from './rules';
import { formatDate, formatTime, limaNow, type Campaign, type VenueConfig, type VenueEvent } from '../app/venue';
import { escapeHtml } from '../render/html';

export function renderBooking(config: VenueConfig, campaign: Campaign, event: VenueEvent | null, now = new Date()): string {
  const box = campaign === 'box';
  const capacity = escapeHtml(String(config.box.capacity));
  const today = limaNow(now).date;
  const date = event ? (event.date < today ? today : event.date) : '';
  const exit = whatsappLink(config.phone, '') ? `
    <a id="whatsapp-link" class="action" target="_blank" rel="noopener noreferrer">
      Consultar por WhatsApp <span aria-hidden="true">↗</span>
    </a>
    <p class="field-note exit-note">Podrás revisar y enviar tu mensaje en WhatsApp. El personal te responderá para confirmar.</p>` : `
    <button id="copy-message" type="button" class="action">Copiar mensaje <span aria-hidden="true">⎘</span></button>
    <p class="field-note exit-note">El contacto por WhatsApp aún está pendiente. Puedes guardar tu consulta.</p>
    <p role="status" class="copy-status" id="copy-status"></p>`;

  return `<div class="booking-wrap">
  <div class="booking-layout">
    <div class="booking-intro">
      <p class="eyebrow"><span aria-hidden="true"></span> Tu mesa</p>
      <h2>Prepara <em>tu visita.</em></h2>
      <p>Elige tu ambiente y cuándo te gustaría venir. El equipo confirmará la disponibilidad y tu reserva por WhatsApp.</p>
      <div class="visit-note">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5l3.3 2"/></svg>
        <span>${escapeHtml(config.hoursText)}</span>
      </div>
    </div>
    <form id="booking-form" class="booking-panel" aria-label="Solicitud de mesa" novalidate>
      <fieldset>
        <legend>Elige tu ambiente</legend>
        <div class="room-options">
          <label class="room-choice"><input type="radio" name="room" value="salon"${box ? '' : ' checked'}><span>Salón</span></label>
          <label class="room-choice"><input type="radio" name="room" value="box"${box ? ' checked' : ''}><span>Box privado</span></label>
        </div>
        <p class="field-note" data-room-note="box"${box ? '' : ' hidden'}>${escapeHtml(config.box.conditions)}</p>
      </fieldset>
      <div class="fields-grid">
        <div class="field">
          <label for="visit-date">Fecha de llegada</label>
          <input type="date" id="visit-date" name="date" required min="${today}" value="${date}" aria-describedby="arrival-note date-error">
          <small class="error" id="date-error"></small>
        </div>
        <div class="field">
          <label for="visit-time">Hora aproximada</label>
          <input type="time" id="visit-time" name="time" required aria-describedby="arrival-note time-error">
          <small class="error" id="time-error"></small>
        </div>
      </div>
      <p class="field-note" id="arrival-note">Hora de Ica. Si llegas después de medianoche, elige la fecha del nuevo día.</p>
      ${event ? `<p class="field-note" id="booking-party"><strong>${escapeHtml(event.title)}</strong> · ${formatDate(event.date)} · ${formatTime(event.starts)}<br>${escapeHtml(event.entry || config.entryConditions)}</p>` : ''}
      <div class="field people-field">
        <label for="guest-count">Número de personas</label>
        <input type="number" id="guest-count" name="guests" inputmode="numeric" step="1" min="1" required
          value="${box ? capacity : 1}"${box ? ` max="${capacity}"` : ''} aria-describedby="capacity-note guests-error">
        <small class="error" id="guests-error"></small>
      </div>
      <p class="field-note" id="capacity-note">
        <span data-room-note="box"${box ? '' : ' hidden'}>El box privado admite hasta ${capacity} personas.</span>
        <span data-room-note="salon"${box ? ' hidden' : ''}>También puedes venir por tu cuenta.</span>
      </p>
      <button id="review-booking" type="submit" class="action" disabled>Revisar mi consulta <span aria-hidden="true">→</span></button>
      <noscript><p class="field-note">Activa JavaScript para revisar tu selección y preparar la consulta de WhatsApp.</p></noscript>
    </form>
    <div class="booking-panel review-panel" id="booking-review" hidden>
      <div class="review-heading">
        <h3 id="selection-title" tabindex="-1">Tu selección</h3>
        <button type="button" class="edit" id="edit-booking">Editar selección</button>
      </div>
      <dl>
        <div><dt>Ambiente</dt><dd id="selected-room"></dd></div>
        <div><dt>Personas</dt><dd id="selected-guests"></dd></div>
        <div><dt>Llegada</dt><dd id="selected-date"></dd></div>
        <div><dt>Hora en Ica</dt><dd id="selected-time"></dd></div>
      </dl>
      <p class="message-label">Tu mensaje</p>
      <p class="prepared-message" id="inquiry-message"></p>
      ${exit}
    </div>
  </div>
</div>`;
}
