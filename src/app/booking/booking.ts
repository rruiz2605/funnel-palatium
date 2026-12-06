import {
  ChangeDetectionStrategy, Component, computed, ElementRef, inject, input, OnInit, signal,
} from '@angular/core';
import { form, FormField, max, min, required } from '@angular/forms/signals';
import { campaignParams } from '../campaigns';
import {
  formatDate, formatTime, limaNow, track,
  type Campaign, type Room, type VenueConfig, type VenueEvent,
} from '../venue';
import { bookingErrors, eventForArrival, inquiryMessage, whatsappLink, type Selection } from './rules';

@Component({
  selector: 'app-booking',
  imports: [FormField],
  templateUrl: './booking.html',
  styleUrl: './booking.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Booking implements OnInit {
  readonly config = input.required<VenueConfig>();
  readonly campaign = input.required<Campaign>();
  readonly event = input<VenueEvent | null>(null);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private started = false;
  private readonly clock = signal(new Date());
  protected readonly today = computed(() => limaNow(this.clock()).date);
  protected readonly selection = signal<Selection>({ room: 'salon', guests: 1, date: '', time: '' });
  protected readonly fields = form(this.selection, (path) => {
    required(path.time);
    min(path.guests, 1);
    max(path.guests, ({ valueOf }) => valueOf(path.room) === 'box' ? this.config().box.capacity : undefined);
  });
  protected readonly reviewed = signal(false);
  protected readonly party = computed(() => eventForArrival(this.selection(), this.event()));
  protected readonly attempted = signal(false);
  protected readonly copyStatus = signal('');
  protected readonly errors = computed(() => {
    const errors = bookingErrors(this.selection(), this.config(), this.event(), this.clock());
    if (this.fields.guests().invalid() && !errors.guests) errors.guests = 'Indica un número entero de personas.';
    return errors;
  });
  protected readonly message = computed(() => this.reviewed()
    ? inquiryMessage(this.selection(), this.campaign(), this.event(), campaignParams()) : '');
  protected readonly link = computed(() => whatsappLink(this.config().phone, this.message()));
  protected readonly formatDate = formatDate;
  protected readonly formatTime = formatTime;

  ngOnInit(): void {
    const event = this.event();
    const box = this.campaign() === 'box';
    const saved = history.state?.palatiumBooking;
    const draft = saved?.selection as Selection | undefined;
    if (saved?.campaign === this.campaign() && draft &&
        (draft.room === 'salon' || draft.room === 'box') &&
        !Object.keys(bookingErrors(draft, this.config(), event)).length && saved?.eventDate === (event?.date ?? '')) {
      this.selection.set(draft);
      this.reviewed.set(true);
      this.started = true;
      return;
    }
    this.selection.set({
      room: box ? 'box' : 'salon', guests: box ? this.config().box.capacity : 1,
      date: event ? (event.date < this.today() ? this.today() : event.date) : '', time: '',
    });
  }

  begin(): void {
    this.clock.set(new Date());
    if (this.started) return;
    this.started = true;
    track('booking_start', this.campaign());
  }

  chooseRoom(room: Room): void {
    this.begin();
    this.reviewed.set(false);
    this.copyStatus.set('');
    this.selection.update(value => ({ ...value, room }));
    this.remember(false);
  }

  protected review(e: Event): void {
    e.preventDefault();
    this.begin();
    this.attempted.set(true);
    if (!this.check()) return;
    this.reviewed.set(true);
    this.remember(true);
    this.focusAfterRender('#selection-title');
  }

  protected edit(): void {
    this.reviewed.set(false);
    this.copyStatus.set('');
    this.remember(false);
    this.focusAfterRender('#visit-date');
  }

  protected openWhatsapp(e: Event): void {
    if (!this.check()) {
      e.preventDefault();
      return;
    }
    track('whatsapp_click', this.campaign());
  }

  protected async copyMessage(): Promise<void> {
    if (!this.check()) return;
    try {
      await navigator.clipboard.writeText(this.message());
      this.copyStatus.set('Mensaje copiado.');
    } catch {
      this.copyStatus.set('Selecciona el mensaje y usa la opción de copiar de tu navegador.');
      const message = this.host.nativeElement.querySelector('#inquiry-message');
      if (message) {
        const range = document.createRange();
        range.selectNodeContents(message);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
    }
  }

  private check(): boolean {
    this.clock.set(new Date());
    const errors = this.errors();
    if (!Object.keys(errors).length) return true;
    this.reviewed.set(false);
    this.attempted.set(true);
    this.remember(false);
    this.focusAfterRender(errors.date ? '#visit-date' : errors.time ? '#visit-time' : '#guest-count');
    return false;
  }

  private remember(reviewed: boolean): void {
    const saved = reviewed ? {
      selection: this.selection(), campaign: this.campaign(), eventDate: this.event()?.date ?? '',
    } : null;
    try {
      history.replaceState({ ...history.state, palatiumBooking: saved }, '');
    } catch {
      // La selección sigue disponible en esta página aunque el navegador limite su historial.
    }
  }

  private focusAfterRender(selector: string): void {
    requestAnimationFrame(() => this.host.nativeElement.querySelector<HTMLElement>(selector)?.focus());
  }
}
