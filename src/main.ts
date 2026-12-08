import './styles.css';
import { campaignAt, campaignHref } from './app/campaigns';
import { track } from './app/venue';

declare global {
  interface Window {
    fbq?: (command: 'trackCustom', name: 'WhatsAppClick', data: { campaign: string }) => void;
  }
}

const campaign = campaignAt(location.pathname);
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
for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-whatsapp]')) {
  link.addEventListener('click', () => {
    track('booking_start', campaign.id);
    track('whatsapp_click', campaign.id);
    window.fbq?.('trackCustom', 'WhatsAppClick', { campaign: campaign.id });
  });
}
