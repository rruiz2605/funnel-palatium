import { campaigns, type CampaignPage } from '../app/campaigns';
import { currentEvent, formatDate, type VenueConfig, type VenueEvent } from '../app/venue';
import { renderBooking, reservationButton, reservationUrl } from '../booking/view';
import { escapeHtml as h, httpUrl } from './html';
import { icon, type IconName } from './icon';
import { metaPixelHead, metaPixelFallback } from './meta-pixel';

export { campaigns };
export const visibleCampaigns = campaigns.filter(item => !item.directOnly);

interface PageOptions {
  now?: Date;
  siteUrl?: string;
  enableMetaPixel?: boolean;
}

const categoryIcons = new Map<string, IconName>([
  ['Cervezas', 'beer'], ['Coctelería', 'glass'], ['Piqueos', 'plate'], ['Copa de invitación', 'cup'],
]);
const soles = new Intl.NumberFormat('es-PE', {
  style: 'currency', currency: 'PEN', maximumFractionDigits: 2, minimumFractionDigits: 0,
});

function brand(size: number): string {
  return `<a class="brand" data-campaign-link href="/">
    <img src="/palatium.svg" width="${size}" height="${size}" alt="">
    <span>PALATIUM<small>RESTOBAR · ICA</small></span>
  </a>`;
}

function header(): string {
  const sections = [['ambientes', 'Ambientes'], ['carta', 'La carta'], ['ubicacion', 'Ubicación']];
  const links = sections.map(([id, label]) => `<a href="#${id}">${label}</a>`).join('');
  const mobileLinks = sections.map(([id, label]) => `<a href="#${id}">${label} ${icon('down')}</a>`).join('');
  return `<a class="skip" href="#contenido">Saltar al contenido</a>
<header class="masthead">
  <div class="wrap masthead-inner">
    ${brand(43)}
    <nav class="desktop-nav" aria-label="Navegación principal">${links}</nav>
    <a class="header-plan" href="#solicitud">Consultar mesa ${icon('diagonal')}</a>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="menu-movil" aria-label="Abrir menú">${icon('menu', 'icon-menu')}${icon('close', 'icon-close')}</button>
  </div>
  <nav id="menu-movil" class="mobile-nav" aria-label="Navegación móvil" hidden>
    ${mobileLinks}
    ${visibleCampaigns.map(item => `<a data-campaign-link href="${h(item.path)}">${h(item.label)} ${icon('diagonal')}</a>`).join('')}
  </nav>
</header>`;
}

function heroImage(page: CampaignPage, party: VenueEvent | null) {
  const localOrigin = 'https://local.invalid';
  const configured = httpUrl(party?.image?.trim(), localOrigin);
  if (!configured) return { src: page.image ?? '/media/hero-' + page.id + '.webp', alt: page.alt };
  const src = configured.origin === localOrigin
    ? configured.pathname + configured.search + configured.hash : configured.href;
  return { src, alt: party?.imageAlt || party?.title || page.alt };
}

function eventTime(value: string): string {
  const [hours, minutes] = value.split(':');
  return `${Number(hours) % 12 || 12}:${minutes} ${Number(hours) < 12 ? 'a' : 'p'}. m.`;
}

function eventDate(party: VenueEvent): string {
  const hours = eventTime(party.starts) + (party.ends ? ' – ' + eventTime(party.ends) : '');
  return `<span>${icon('calendar')}<time datetime="${h(party.date)}">${h(formatDate(party.date))}</time></span>
    <span>${icon('clock')}${h(hours)}</span>`;
}

function campaignProgress(page: CampaignPage): string {
  if (page.directOnly) return '';
  const pageNumber = String(visibleCampaigns.findIndex(item => item.id === page.id) + 1).padStart(2, '0');
  const count = String(visibleCampaigns.length).padStart(2, '0');
  const indicators = visibleCampaigns.map(item => {
    const active = item.id === page.id ? ' class="active" aria-current="page"' : '';
    return `<a href="${h(item.path)}" data-campaign-link${active} aria-label="${h(item.label)}" title="${h(item.label)}"></a>`;
  }).join('');
  return `<nav class="scene-progress" aria-label="Portadas de campaña"><span class="scene-count"><b>${pageNumber}</b> / ${count}</span>${indicators}</nav>`;
}

function hero(page: CampaignPage, party: VenueEvent | null, image: ReturnType<typeof heroImage>, bookingUrl: string | null): string {
  const heading = party
    ? `<h1 id="portada" class="event-title">${h(party.title)}</h1><p class="event-date">${eventDate(party)}</p>`
    : `<h1 id="portada">${h(page.headline[0])} <em>${h(page.headline[1])}</em></h1>`;
  return `<section class="hero theme-${page.id}" aria-labelledby="portada">
    <div class="hero-picture"><img class="hero-img" src="${h(image.src)}" alt="${h(image.alt)}" fetchpriority="high" width="509" height="603"></div>
    <div class="hero-shade"></div>
    <div class="wrap hero-inner">
      <div class="hero-text">
        <p class="eyebrow hero-kicker"><span></span>${h(party?.theme || page.theme)}</p>
        ${heading}
        <p class="hero-desc">${h(party ? party.description : page.intro)}</p>
        ${bookingUrl ? reservationButton(bookingUrl, page.cta, 'primary-action') : ''}
      </div>
      <div class="hero-foot">
        <a class="discover" href="#ambientes"><span>${icon('down')}</span> Más información</a>
        ${campaignProgress(page)}
      </div>
    </div>
  </section>`;
}

function campaignNav(page: CampaignPage): string {
  const links = visibleCampaigns.map(item => {
    const selected = item.id === page.id ? ' class="selected" aria-current="page"' : '';
    return `<a href="${h(item.path)}" data-campaign-link${selected}>${icon(item.icon)}<span>${h(item.label)}</span>${icon('diagonal', 'plan-arrow')}</a>`;
  }).join('');
  return `<nav class="campaign-nav" aria-label="Elige tu plan"><div class="wrap campaign-inner">
    <span class="campaign-label">Elige tu plan</span>${links}
  </div></nav>`;
}

function environments(config: VenueConfig, party: VenueEvent | null): string {
  const intro = party ? `<p class="eyebrow tag"><span></span>Para romper el hielo</p>
        <h2 id="ambiente-titulo" class="section-title">¿Te invito un trago? <em>Tú eliges por qué brindamos.</em></h2>
        <p class="invitation">Si a los dos les provoca, pide una <a href="#carta">copa de invitación</a> en la barra y compartan el brindis en tu mesa.</p>`
    : `<p class="eyebrow tag"><span></span>Los ambientes</p>
        <h2 id="ambiente-titulo" class="section-title">Hay noches para bailar con todos. <em>Y otras para brindar entre cuatro.</em></h2>`;
  return `<section class="experience section" id="ambientes" tabindex="-1" aria-labelledby="ambiente-titulo">
    <div class="wrap environment-grid">
      <div class="environment-text">
        ${intro}
        <div class="room-option">
          <span class="room-icon">${icon('glass')}</span>
          <div><h3>El salón</h3><p>Barra, mesas y música para venir por tu cuenta o con amigos.</p></div>
        </div>
        <div class="room-option">
          <span class="room-icon">${icon('sofa')}</span>
          <div><h3>El box privado</h3><p>${h(config.box.inclusions)}</p></div>
        </div>
        <p class="box-conditions">${h(config.box.conditions)}</p>
      </div>
      <figure class="venue-photo">
        <div class="photo-pair">
          <img class="image-back" src="/media/salon-noche-960.webp" srcset="/media/salon-noche-480.webp 480w, /media/salon-noche-960.webp 960w" sizes="(min-width: 760px) 33vw, 78vw" width="960" height="695" alt="Clientes reunidos en el salón de PALATIUM, iluminado en azul y magenta." loading="lazy">
          <img class="image-front" src="/media/barra-noche-480.webp" srcset="/media/barra-noche-480.webp 480w, /media/barra-noche-900.webp 900w" sizes="(min-width: 760px) 16vw, 35vw" width="900" height="1600" alt="Vista frontal de la barra de PALATIUM, con el letrero de neón rosa y dorado." loading="lazy">
        </div>
        <figcaption><span class="tiny-spark" aria-hidden="true">✦</span> La barra y el salón de Palatium <span class="caption-rule"></span> Ica, Perú</figcaption>
      </figure>
    </div>
  </section>`;
}

function menu(config: VenueConfig, party: VenueEvent | null): string {
  const categories = [...new Set(config.menu.map(item => item.category))];
  if (party) categories.sort((a, b) => Number(b === 'Copa de invitación') - Number(a === 'Copa de invitación'));
  const rows = categories.map(category => {
    const products = config.menu.filter(item => item.category === category && item.confirmed);
    const entries = products.map(item => {
      const price = item.price === null ? 'Precio por confirmar' : soles.format(item.price);
      return `<li><span>${h(item.name)}</span> <b>${h(price)}</b></li>`;
    }).join('');
    return `<div class="menu-row">
      <div class="category-head">${icon(categoryIcons.get(category) || 'glass')}<h3>${h(category)}</h3></div>
      ${entries ? '<ul>' + entries + '</ul>' : ''}
      ${category === 'Copa de invitación' ? '<p>Una copa que puedes ofrecer a una anfitriona. Se cobra aparte de tu bebida y compartir la mesa es opcional para ambos.</p>' : ''}
    </div>`;
  }).join('');
  return `<section id="carta" tabindex="-1" class="menu-section section" aria-labelledby="carta-titulo">
    <div class="wrap menu-grid">
      <div class="menu-intro">
        <p class="eyebrow tag"><span></span>La carta</p>
        <h2 id="carta-titulo" class="section-title">${party ? 'Tu copa <em>y la suya.</em>' : 'Algo para <em>brindar.</em>'}</h2>
        <p>${h(config.menuNote)}</p>
        <img class="neon-detail" src="/media/neon-480.webp" srcset="/media/neon-480.webp 480w, /media/neon.webp 960w" sizes="(max-width: 680px) 90vw, 355px" width="480" height="640" alt="Detalle del letrero de neón y las botellas de la barra real." loading="lazy">
      </div>
      <div class="menu-list">${rows}</div>
    </div>
  </section>`;
}

function visit(config: VenueConfig, party: VenueEvent | null): string {
  const map = httpUrl(config.mapUrl);
  const embed = httpUrl(config.mapEmbedUrl);
  const hours = party
    ? `<h3>${h(party.title)}</h3><p class="event-schedule">${eventDate(party)}</p><p>${h(party.entry)}</p>`
    : `<h3>Horarios</h3><p>${h(config.hoursText)}</p>`;
  const directions = map
    ? `<a href="${h(map.href)}" target="_blank" rel="noopener noreferrer">Cómo llegar ${icon('diagonal')}</a>`
    : config.address ? '' : '<p>Al consultar tu mesa, el equipo te comparte la dirección exacta.</p>';
  return `<section class="visit-section section" id="ubicacion" tabindex="-1" aria-labelledby="visita-titulo">
    <div class="wrap visit-grid">
      <div>
        <p class="eyebrow tag"><span></span>Tu visita</p><h2 class="section-title" id="visita-titulo">Antes de <em>venir.</em></h2>
        <figure class="arrival-photo">
          <img src="/media/entrada-palatium-480.webp" srcset="/media/entrada-palatium-480.webp 480w, /media/entrada-palatium-960.webp 960w" sizes="(min-width: 760px) 345px, 90vw" width="960" height="613" alt="Vista desde la entrada de PALATIUM hacia la barra, con luces rosas y piso a cuadros." loading="lazy">
        </figure>
      </div>
      <div class="visit-details">
        <div class="visit-item">${icon('pin')}<div><h3>Ubicación</h3><p>${h(config.address || config.city)}</p>${directions}
          ${embed ? `<iframe class="venue-map" src="${h(embed.href)}" title="Mapa de ubicación de PALATIUM" loading="lazy" allowfullscreen></iframe>` : ''}
        </div></div>
        <div class="visit-item">${icon(party ? 'music' : 'clock')}<div>${hours}</div></div>
        <details><summary>¿Puedo ir solo?<span aria-hidden="true"></span></summary><p>Claro. Puedes venir por una cerveza, pedir algo para picar y disfrutar de la música. Si te provoca conversar, puedes invitarle una copa a una de nuestras anfitrionas y compartir la mesa si ambos lo desean.</p></details>
      </div>
    </div>
  </section>`;
}

function pageHead(page: CampaignPage, config: VenueConfig, party: VenueEvent | null, image: ReturnType<typeof heroImage>, siteUrl?: string): string {
  const title = (party?.title || page.headline.join(' ').replace(/\.$/, '')) + ' · PALATIUM Restobar Ica';
  const descriptions = {
    barra: 'Descubre la barra, el salón y los piqueos de PALATIUM Restobar Ica. Elige cuándo venir y consulta tu mesa por WhatsApp.',
    box: `Conoce el box privado de PALATIUM Restobar Ica para hasta ${config.box.capacity} personas. Revisa las condiciones y consulta una fecha para tu grupo.`,
    eventos: 'Consulta los próximos eventos de PALATIUM Restobar Ica y reserva una mesa para una noche de música y baile.',
    viernes: 'Consulta la agenda de los viernes en PALATIUM Restobar Ica y elige una fecha para disfrutar de música y baile.',
  };
  const description = party ? `${party.title} en PALATIUM Restobar Ica el ${formatDate(party.date)}. ${party.description}` : descriptions[page.id];
  const base = httpUrl(siteUrl);
  const canonical = base ? new URL(page.path, base.origin).href : null;
  const shareImage = base ? new URL(image.src, base.origin).href : httpUrl(image.src)?.href;
  return `<meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${h(title)}</title>
  <meta name="description" content="${h(description)}">
  ${page.directOnly ? '<meta name="robots" content="noindex">' : ''}
  <meta name="theme-color" content="#160f0e">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="es_PE">
  <meta property="og:site_name" content="PALATIUM Restobar Ica">
  <meta property="og:title" content="${h(title)}">
  <meta property="og:description" content="${h(description)}">
  ${canonical ? `<link rel="canonical" href="${h(canonical)}"><meta property="og:url" content="${h(canonical)}">` : ''}
  ${shareImage ? `<meta property="og:image" content="${h(shareImage)}"><meta property="og:image:alt" content="${h(image.alt)}"><meta name="twitter:card" content="summary_large_image">` : ''}
  <link rel="icon" type="image/svg+xml" href="/palatium.svg">
  <link rel="stylesheet" href="/assets/site.css">
  <link rel="preload" href="/fonts/cormorant-garamond.woff2" as="font" type="font/woff2" crossorigin>
  <script type="module" src="/assets/site.js"></script>`;
}

export function renderPage(page: CampaignPage, config: VenueConfig, options: PageOptions = {}): string {
  const now = options.now ?? new Date();
  const party = currentEvent(config, now, page.id);
  const image = heroImage(page, party);
  const bookingUrl = reservationUrl(config.phone, party);
  const pixelId = options.enableMetaPixel !== false && typeof config.metaPixelId === 'string' &&
    /^\d+$/.test(config.metaPixelId) ? config.metaPixelId : null;
  return `<!doctype html>
<html lang="es-PE">
<head>${pageHead(page, config, party, image, options.siteUrl)}
${pixelId ? metaPixelHead(pixelId, page.id) : ''}</head>
<body data-campaign="${page.id}">
${pixelId ? metaPixelFallback(pixelId) : ''}
${header()}
<main id="contenido" tabindex="-1">
  ${hero(page, party, image, bookingUrl)}
  ${campaignNav(page)}
  ${environments(config, party)}
  ${menu(config, party)}
  ${visit(config, party)}
  ${renderBooking(bookingUrl, party?.toast)}
</main>
<footer><div class="wrap footer-inner">
  ${brand(38)}
  <span>${h(config.city)} <i>·</i> Solo mayores de 18 años</span>
  <a href="#contenido">Volver arriba ↑</a>
</div></footer>
</body></html>`;
}
