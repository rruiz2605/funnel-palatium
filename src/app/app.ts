import { ChangeDetectionStrategy, Component, computed, signal, viewChild } from '@angular/core';
import { campaigns, campaignAt, campaignHref } from './campaigns';
import { Booking } from './booking/booking';
import { Icon, type IconName } from './icon';
import { currentEvent, formatDate, loadVenue, track, type Room, type VenueConfig } from './venue';

@Component({
  selector: 'app-root',
  imports: [Booking, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
})
export class App {
  readonly pages = campaigns;
  readonly page = campaignAt(location.pathname);
  readonly pageNumber = String(campaigns.indexOf(this.page) + 1).padStart(2, '0');
  readonly venue = signal<VenueConfig | null>(null);
  readonly loadError = signal(false);
  readonly menuOpen = signal(false);
  readonly booking = viewChild(Booking);
  readonly formatDate = formatDate;
  readonly daysLabel = (days: number[]) => days.map(day =>
    ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][day]).join(', ');
  readonly event = computed(() => {
    const venue = this.venue();
    return venue && this.page.id === 'viernes' ? currentEvent(venue) : null;
  });
  readonly menuSections = computed(() => {
    const menu = this.venue()?.menu ?? [];
    return [...new Set(menu.map(item => item.category))].map(name => ({
      name, items: menu.filter(item => item.category === name && item.confirmed),
    }));
  });
  readonly categoryIcons: Record<string, IconName> = {
    'Cervezas': 'beer', 'Coctelería': 'glass', 'Piqueos': 'plate', 'Copa de invitación': 'cup',
  };

  constructor() {
    document.title = this.page.headline.join(' ').replace(/\.$/, '') + ' · PALATIUM Restobar Ica';
    track('visit', this.page.id);
    void this.refresh();
  }

  async refresh(): Promise<void> {
    this.loadError.set(false);
    try {
      this.venue.set(await loadVenue());
      const event = this.event();
      if (event) document.title = event.title + ' · PALATIUM Restobar Ica';
      if (location.hash) {
        const anchor = location.hash.slice(1);
        requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView());
      }
    } catch {
      this.loadError.set(true);
    }
  }

  link(path: string): string { return campaignHref(path, location.search); }

  anchor(id: string): string { return location.pathname + location.search + '#' + id; }

  closeMenu(): void { this.menuOpen.set(false); }

  goBooking(room?: Room): void {
    this.closeMenu();
    if (room) this.booking()?.chooseRoom(room);
    this.booking()?.begin();
  }

  price(value: number | null): string {
    return value === null ? 'Precio por confirmar' : new Intl.NumberFormat('es-PE', {
      style: 'currency', currency: 'PEN', maximumFractionDigits: 2, minimumFractionDigits: 0,
    }).format(value);
  }
}
