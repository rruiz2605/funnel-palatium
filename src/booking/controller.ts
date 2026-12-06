import { campaignParams } from '../app/campaigns';
import { bookingErrors, eventForArrival, inquiryMessage, whatsappLink, type Selection } from './rules';
import { formatDate, formatTime, limaNow, track, type Campaign, type Room, type VenueConfig, type VenueEvent } from '../app/venue';

function element<T extends HTMLElement = HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Falta el elemento del formulario: ${id}`);
  return node as T;
}

export function mountBooking(config: VenueConfig, campaign: Campaign, event: VenueEvent | null) {
  const form = element<HTMLFormElement>('booking-form');
  const review = element('booking-review');
  const date = element<HTMLInputElement>('visit-date');
  const time = element<HTMLInputElement>('visit-time');
  const guests = element<HTMLInputElement>('guest-count');
  const rooms = form.elements.namedItem('room') as RadioNodeList;
  const roomNotes = form.querySelectorAll<HTMLElement>('[data-room-note]');
  const party = document.getElementById('booking-party');
  const link = document.querySelector<HTMLAnchorElement>('#whatsapp-link');
  const message = element('inquiry-message');
  const copyStatus = document.getElementById('copy-status');
  const errorFields = { date, time, guests };
  let attempted = false;
  let started = false;

  function selection(): Selection {
    return { date: date.value, time: time.value, guests: guests.valueAsNumber, room: rooms.value === 'box' ? 'box' : 'salon' };
  }

  function begin(): void {
    date.min = limaNow().date;
    if (started) return;
    started = true;
    track('booking_start', campaign);
  }

  function renderErrors(focus = false): boolean {
    const errors = bookingErrors(selection(), config, event);
    let firstInvalid: HTMLInputElement | undefined;
    for (const name of ['date', 'time', 'guests'] as const) {
      const field = errorFields[name];
      const error = errors[name];
      element(name + '-error').textContent = error ?? '';
      field.setAttribute('aria-invalid', String(Boolean(error)));
      if (error) firstInvalid ??= field;
    }
    if (focus) firstInvalid?.focus();
    return !firstInvalid;
  }

  function updateForm(): void {
    const current = selection();
    for (const note of roomNotes) note.hidden = note.dataset['roomNote'] !== current.room;
    if (current.room === 'box') guests.max = String(config.box.capacity);
    else guests.removeAttribute('max');
    if (party) party.hidden = !eventForArrival(current, event);
    if (attempted) renderErrors();
  }

  function remember(confirmed: Selection | null): void {
    const saved = confirmed ? { selection: confirmed, campaign, eventDate: event?.date ?? '' } : null;
    try {
      history.replaceState({ ...history.state, palatiumBooking: saved }, '');
    } catch {
      // El resumen también funciona cuando el navegador restringe el historial.
    }
  }

  function showForm(): void {
    review.hidden = true;
    form.hidden = false;
    link?.removeAttribute('href');
    if (copyStatus) copyStatus.textContent = '';
    remember(null);
    updateForm();
  }

  function chooseRoom(room: Room): void {
    begin();
    rooms.value = room;
    showForm();
  }

  function showReview(current: Selection): void {
    element('selected-room').textContent = current.room === 'box' ? 'Box privado' : 'Salón';
    element('selected-guests').textContent = String(current.guests);
    element('selected-date').textContent = formatDate(current.date);
    element('selected-time').textContent = formatTime(current.time);
    const text = inquiryMessage(current, campaign, event, campaignParams());
    message.textContent = text;
    const href = whatsappLink(config.phone, text);
    if (link && href) link.href = href;
    form.hidden = true;
    review.hidden = false;
    remember(current);
  }

  function checkBeforeExit(): boolean {
    if (!Object.keys(bookingErrors(selection(), config, event)).length) return true;
    attempted = true;
    showForm();
    renderErrors(true);
    return false;
  }

  form.addEventListener('focusin', begin);
  form.addEventListener('input', updateForm);
  form.addEventListener('submit', e => {
    e.preventDefault();
    begin();
    attempted = true;
    if (!renderErrors(true)) return;
    showReview(selection());
    element('selection-title').focus();
  });
  element('edit-booking').addEventListener('click', () => {
    showForm();
    date.focus();
  });
  link?.addEventListener('click', e => {
    if (checkBeforeExit()) track('whatsapp_click', campaign);
    else e.preventDefault();
  });
  document.getElementById('copy-message')?.addEventListener('click', async () => {
    if (!checkBeforeExit() || !copyStatus) return;
    try {
      await navigator.clipboard.writeText(message.textContent ?? '');
      copyStatus.textContent = 'Mensaje copiado.';
    } catch {
      copyStatus.textContent = 'Selecciona el mensaje y usa la opción de copiar de tu navegador.';
      const range = document.createRange();
      range.selectNodeContents(message);
      const selected = window.getSelection();
      selected?.removeAllRanges();
      selected?.addRange(range);
    }
  });

  date.min = limaNow().date;
  if (date.value === date.defaultValue) {
    date.value = event ? (event.date < date.min ? date.min : event.date) : '';
  }
  const saved = history.state?.palatiumBooking;
  const draft = saved?.selection as Selection | undefined;
  if (saved?.campaign === campaign && saved?.eventDate === (event?.date ?? '') &&
      draft && (draft.room === 'salon' || draft.room === 'box') &&
      !Object.keys(bookingErrors(draft, config, event)).length) {
    rooms.value = draft.room;
    date.value = draft.date;
    time.value = draft.time;
    guests.value = String(draft.guests);
    started = true;
    showReview(draft);
  }
  updateForm();
  element<HTMLButtonElement>('review-booking').disabled = false;
  return { begin, chooseRoom };
}
