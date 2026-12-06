import './styles.css';
import './booking/styles.css';
import { campaignAt, campaignHref } from './app/campaigns';
import { currentEvent, track, type VenueConfig } from './app/venue';
import { mountBooking } from './booking/controller';

const campaign = campaignAt(location.pathname);
const config: VenueConfig = JSON.parse(document.getElementById('venue-data')!.textContent!);
const event = campaign.id === 'viernes' ? currentEvent(config) : null;
const booking = mountBooking(config, campaign.id, event);
track('visit', campaign.id);

for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-campaign-link]')) {
  link.href = campaignHref(link.pathname, location.search);
}

const menuButton = document.querySelector<HTMLButtonElement>('.menu-toggle')!;
const menu = document.getElementById('menu-movil')!;
function setMenu(open: boolean): void {
  menu.hidden = !open;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
}

menuButton.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', event => {
  if (event.target instanceof Element && event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !menu.hidden) {
    setMenu(false);
    menuButton.focus();
  }
});
for (const link of document.querySelectorAll<HTMLElement>('[data-booking-start]')) {
  link.addEventListener('click', () => {
    setMenu(false);
    const room = link.dataset['room'];
    if (room === 'salon' || room === 'box') booking.chooseRoom(room);
    else booking.begin();
  });
}
