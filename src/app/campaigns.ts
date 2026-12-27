import type { Campaign } from './venue';

export interface CampaignPage {
  id: Campaign;
  path: string;
  label: string;
  directOnly?: boolean;
  image?: string;
  theme: string;
  headline: [string, string];
  intro: string;
  cta: string;
  alt: string;
  icon: 'glass' | 'sofa' | 'music';
}

const danceFloor = {
  image: '/media/hero-eventos.webp',
  alt: 'Escena de campaña de un grupo bailando entre luces magenta.',
  icon: 'music',
} as const;

export const campaigns: CampaignPage[] = [
  {
    id: 'barra', path: '/', label: 'La barra', theme: 'Copas, música y baile',
    headline: ['Nos vemos', 'en la barra.'],
    intro: 'Ven por una copa, conoce a nuestras anfitrionas, comparte un trago y, cuando suene tu canción, sal a bailar.',
    cta: 'Realizar una reserva', alt: 'Retrato de campaña de una mujer conversando junto al neón rosa de la barra.', icon: 'glass',
  },
  {
    id: 'box', path: '/box', label: 'El box privado', theme: 'Un brindis entre cuatro',
    headline: ['Una mesa', 'para los tuyos.'],
    intro: 'Reúne a tu grupo en el box privado. Una mesa para compartir, brindar y celebrar a su ritmo.',
    cta: 'Consultar el box', alt: 'Escena de campaña de un grupo de amigos brindando con cócteles.', icon: 'sofa',
  },
  {
    id: 'eventos', path: '/eventos', label: 'Eventos', theme: 'Música y baile',
    headline: ['Eventos en', 'Palatium.'],
    intro: 'Pregunta por nuestra próxima fiesta temática o elige una fecha para venir a brindar en la barra.',
    cta: 'Reservar mi mesa', ...danceFloor,
  },
  {
    id: 'viernes', path: '/viernes', label: 'Los viernes', theme: 'Música y pista',
    directOnly: true,
    headline: ['El viernes', 'se baila.'],
    intro: 'Descubre nuestras fiestas temáticas y vive la sensualidad de la noche',
    cta: 'Consultar mesa para el viernes', ...danceFloor,
  },
];

export function campaignAt(path: string): CampaignPage {
  const normalized = path.replace(/\/+$/, '') || '/';
  return campaigns.find(item => item.path === normalized) ?? campaigns[0];
}

export function campaignParams(search = location.search): Record<string, string> {
  return Object.fromEntries([...new URLSearchParams(search)].filter(([key]) =>
    /^utm_[a-z0-9_]+$/i.test(key) || ['fbclid', 'gclid'].includes(key)
  ));
}

export function campaignHref(path: string, search: string): string {
  const retained = new URLSearchParams(campaignParams(search));
  return retained.size ? path + '?' + retained.toString() : path;
}
