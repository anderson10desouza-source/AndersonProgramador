export type PartnerMediaKind = 'photo' | 'video' | 'audio' | 'message';

export interface PartnerMediaItem {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  mediaUrl?: string;
  text?: string;
  kind?: PartnerMediaKind;
  duration?: string;
  tag?: string;
  createdAt?: string;
}

export interface Partner {
  id: string;
  name: string;
  role: string;
  shortRole: string;
  badgeText: string;
  badgeIcon: string;
  description: string;
  fullBio: string;
  whatsapp: string;
  instagram: string;
  email: string;
  avatarUrl: string;
  coverUrl: string;
  featuredVideoTitle: string;
  featuredVideoSubtitle: string;
  featuredVideoDuration: string;
  videos: PartnerMediaItem[];
  gallery: PartnerMediaItem[];
  services: string[];
  isCustom?: boolean;
}

export const ANDERSON_CONTACT = {
  name: 'Anderson Programador',
  tagline: 'Sistemas & Designer Gráfico',
  shortTagline: 'Sistemas & Design',
  phoneDisplay: '(82) 98769-6152',
  whatsappDigits: '5582987696152',
  heroImageUrl:
    '/assets/aistudio/WhatsApp_Image_2026-11-26_at_09.40.41_0c3d36d7.jpeg',
};

const IMG_CARLOS_AVATAR =
  'https://lh3.googleusercontent.com/aida/ALJJyrA11mqJ4JggGd8k3Z-XlWJccmhfrmFIrbua3ej7WvHQlI66PQQKB0V8XKogJn3JeO9eXlAaD9wWdbRhRJ1mHMrHmXX3_z-AfGz8fgRHcLnilWMj1N0hQJL352hPwJgtbLsbJYlenTEWZpVlQbR3CfeYvm7s0Uxqx8cx1kt9g6VrUaWfIJCh9M9ud2TcrcC3OoAxEXfxqG-X0ji6R4TTUykbQQBGbJUoDUoyZEeh_kcBBWWy3M1KAGI';
const IMG_CARLOS_STUDIO =
  'https://lh3.googleusercontent.com/aida/ALJJyrCsDpi-gGZIWQKSeKg_l7qSjoqjQV7VNeW9vP5gDjfChth4owRpu5BLacIxsfWjIw6iyeZtgHiKmSAecfTaIzhe85NscKJVbDyhpupYLiZtjGxpSRY6juQsmlfTbUp08TYw-pmHojRehAtv1V5YF0tCqipYY70LXKZR9XO2XPqwE9WZkkp0ChAf1O_uf1xMo6hVVayVa2wwStP9p0GafqFYS3qUXnaxyiAZoGVUj115z3xjzoQvtLxffjBoAZACnQ';

const IMG_JULIANA_AVATAR =
  'https://lh3.googleusercontent.com/aida/ALJJyrBVUfQcw4PIi5xFzoWmakZWggNlr7w0MT8K-ZAU7iq3LHl92xLWCj-Xr53x_ALLPHRyhlTR649b61SLxFvwQVzv0L7yNJKcu2-dWi52jnnPBAXKjHE7kzjnvvQaH8RaeJtxb1PBGHnLScB5OKYfNRYMxu8lLKxX50Wf-kvcjMualyzMsOFblmCnZyghHS_6RcKq68VcEGVHPjU99XNIQnShBIQnmP7qMTyeOF4GT0Zny_Nny9aitJwFXg';
const IMG_JULIANA_DESK =
  'https://lh3.googleusercontent.com/aida/ALJJyrD582mlAsGzipywN3Oi8nW9qmXiwNK_w_kUnmYM0upIQowlc1S_yWkjsNqxGVQ9plbVUvx8ZTBVTja4BeTcGW9f2ZzSFiUeglMdXf0ElvbpEvrmh1-lveAfcEFFZQ7gVXkZEV5Ep16eFKw3ktY4v39VYcISpZtGVleMpzj4D4S2iyvG1huB4um9POGzHzp_rsFuIZjgq4lCBFKP6PPiJn2bI51emP-ddcl2YNTI-spMQsnOfXveNr46yowWl2MdraHY';

const IMG_RAFAEL_AVATAR =
  'https://lh3.googleusercontent.com/aida/ALJJyrCCz0wX0W0aQ0Rw2xyIJtxmoY_8WxngE4miWBFHwTE2Moxw4eLC7TrHRoa0yTYQ4y-ZeFvjJTtX2NR-AHx6uapKhVVbXVQDijTfu4euYlVITCXoUNfr5WHa1sl4zmonxTzw0RPxPfmU1Y7Z7XtuX6umGK_tuxajff5nj7lGR8yg_--KmUM0b91aqj9ycUDGN553OJmJJRsXnHe5kw5GqMsxq_XrRNRn_OaPe1GRy7YnmPW77ppSfjc';
const IMG_RAFAEL_PRINT =
  'https://lh3.googleusercontent.com/aida/ALJJyrBqLRrATRkhj2TLNARCcw_o1B8OBlQfMosHm7GwX3x3upiXP3XDcFtw7NtitZErFaL3lvjf3xW6dT3TPKaNaVUKYOsIm9_rv2fBQB5_vtxl30DXg1V-9McxyjYDs4HXbVBoQdTVuxt3kQkATiY89P3JL3waG5Das2FL8OoLDUxwEBvfPme0W-xI3JTYcOf3QzZU5B_XPT3BHrOJgZa4-1Jp3MlEjFNykSfBoh0pyjunDkKv3f97S_Pyhp2_qOI3ZHg';

export const INITIAL_PARTNERS: Partner[] = [
  {
    id: 'carlos-mendes',
    name: 'Carlos Mendes',
    role: 'Produtora Audiovisual',
    shortRole: 'Vídeo & Fotografia',
    badgeText: 'PRODUTORA AUDIOVISUAL',
    badgeIcon: 'videocam',
    description:
      'Gravação de vídeos comerciais, reels para empresas e cobertura fotográfica de eventos.',
    fullBio:
      'Produção de vídeos comerciais, reels para redes sociais, gravações institucionais e cobertura fotográfica profissional em Maceió e região.',
    whatsapp: '(82) 99914-3320',
    instagram: '@carlosmendes.rec',
    email: 'contato@carlosmendes.rec.br',
    avatarUrl: IMG_CARLOS_AVATAR,
    coverUrl: IMG_CARLOS_STUDIO,
    featuredVideoTitle: 'Showreel Comercial 2026',
    featuredVideoSubtitle: 'Clipes institucionais, gravações em estúdio e cobertura de eventos',
    featuredVideoDuration: '01:24',
    videos: [
      {
        id: 'carlos-vid-1',
        title: 'Showreel Comercial 2026 — Carlos Mendes',
        subtitle: 'Clipes institucionais, gravações em estúdio e cobertura de eventos',
        imageUrl: IMG_CARLOS_STUDIO,
        duration: '01:24',
        tag: 'Institucional',
      },
      {
        id: 'carlos-vid-2',
        title: 'Bastidores de Gravação — Campanha Local',
        subtitle: 'Bastidores de Gravação',
        imageUrl: IMG_JULIANA_DESK,
        duration: '00:48',
        tag: 'Reels',
      },
      {
        id: 'carlos-vid-3',
        title: 'Vídeo Produto & Embalagem',
        subtitle: 'Vídeo Produto & Marca',
        imageUrl: IMG_RAFAEL_PRINT,
        duration: '01:05',
        tag: 'Comercial',
      },
    ],
    gallery: [
      {
        id: 'carlos-img-1',
        title: 'Set de Gravação',
        subtitle: 'Iluminação e câmera cinema',
        imageUrl: IMG_CARLOS_STUDIO,
      },
      {
        id: 'carlos-img-2',
        title: 'Pós-produção',
        subtitle: 'Edição e color grading',
        imageUrl: IMG_JULIANA_DESK,
      },
      {
        id: 'carlos-img-3',
        title: 'Fotografia de Produto',
        subtitle: 'Ensaios comerciais em estúdio',
        imageUrl: IMG_RAFAEL_PRINT,
      },
    ],
    services: [
      'Vídeos institucionais e comerciais',
      'Reels e conteúdos verticais para Instagram',
      'Cobertura fotográfica de eventos e lançamentos',
    ],
  },
  {
    id: 'juliana-costa',
    name: 'Juliana Costa',
    role: 'Marketing & Tráfego Pago',
    shortRole: 'Marketing & Tráfego Pago',
    badgeText: 'MARKETING & TRÁFEGO PAGO',
    badgeIcon: 'campaign',
    description:
      'Gestão de anúncios no Instagram e Google, posicionamento digital e funis de vendas.',
    fullBio:
      'Estratégia digital completa, gestão de campanhas no Meta Ads e Google Ads, funis de conversão e acompanhamento de métricas para negócios locais e digitais.',
    whatsapp: '(82) 99842-1108',
    instagram: '@julianacosta.mkt',
    email: 'contato@julianacosta.mkt.br',
    avatarUrl: IMG_JULIANA_AVATAR,
    coverUrl: IMG_JULIANA_DESK,
    featuredVideoTitle: 'Estratégia Digital & Funis',
    featuredVideoSubtitle: 'Como estruturar campanhas de tráfego pago com foco em retorno real',
    featuredVideoDuration: '01:42',
    videos: [
      {
        id: 'juliana-vid-1',
        title: 'Juliana Costa — Cases de Tráfego',
        subtitle: 'Campanhas no Meta Ads e Google Ads com foco em leads qualificados',
        imageUrl: IMG_JULIANA_DESK,
        duration: '01:42',
        tag: 'Cases',
      },
      {
        id: 'juliana-vid-2',
        title: 'Planejamento de Funil Local',
        subtitle: 'Estrutura de anúncios para empresas de serviços',
        imageUrl: IMG_CARLOS_STUDIO,
        duration: '01:10',
        tag: 'Estratégia',
      },
      {
        id: 'juliana-vid-3',
        title: 'Criativos que Convertem',
        subtitle: 'Alinhamento entre design gráfico e performance',
        imageUrl: IMG_RAFAEL_PRINT,
        duration: '00:55',
        tag: 'Criativos',
      },
    ],
    gallery: [
      {
        id: 'juliana-img-1',
        title: 'Mesa de Estratégia',
        subtitle: 'Análise de métricas e campanhas',
        imageUrl: IMG_JULIANA_DESK,
      },
      {
        id: 'juliana-img-2',
        title: 'Produção de Anúncios',
        subtitle: 'Roteiros e gravação para tráfego',
        imageUrl: IMG_CARLOS_STUDIO,
      },
      {
        id: 'juliana-img-3',
        title: 'Materiais de Marca',
        subtitle: 'Posicionamento visual multicanal',
        imageUrl: IMG_RAFAEL_PRINT,
      },
    ],
    services: [
      'Gestão de anúncios no Instagram, Facebook e Google',
      'Estruturação de funis de vendas e landing pages',
      'Consultoria de posicionamento e análise de métricas',
    ],
  },
  {
    id: 'rafael-oliveira',
    name: 'Rafael Oliveira',
    role: 'Gráfica & Impressão',
    shortRole: 'Gráfica & Impressão',
    badgeText: 'GRÁFICA & IMPRESSÃO',
    badgeIcon: 'print',
    description:
      'Impressão de cartões, banners, lonas, adesivos e embalagens personalizadas com entrega rápida.',
    fullBio:
      'Impressão digital e offset de alta definição para cartões de visita, banners, lonas, rótulos adesivos, folhetos e embalagens personalizadas em Alagoas.',
    whatsapp: '(82) 99755-8841',
    instagram: '@rafaelgrafica.al',
    email: 'atendimento@rafaelgrafica.al.br',
    avatarUrl: IMG_RAFAEL_AVATAR,
    coverUrl: IMG_RAFAEL_PRINT,
    featuredVideoTitle: 'Acabamentos Gráficos de Alta Qualidade',
    featuredVideoSubtitle: 'Verniz localizado, corte especial e impressão em grandes formatos',
    featuredVideoDuration: '01:12',
    videos: [
      {
        id: 'rafael-vid-1',
        title: 'Rafael Oliveira — Produção & Acabamentos',
        subtitle: 'Impressão de alta definição e corte especial para marcas',
        imageUrl: IMG_RAFAEL_PRINT,
        duration: '01:12',
        tag: 'Produção',
      },
      {
        id: 'rafael-vid-2',
        title: 'Banners e Comunicação Visual',
        subtitle: 'Lonas e adesivos para fachadas e eventos',
        imageUrl: IMG_CARLOS_STUDIO,
        duration: '00:52',
        tag: 'Comunicação',
      },
      {
        id: 'rafael-vid-3',
        title: 'Kits Corporativos Personalizados',
        subtitle: 'Cartões, pastas e embalagens sob medida',
        imageUrl: IMG_JULIANA_DESK,
        duration: '01:08',
        tag: 'Kits',
      },
    ],
    gallery: [
      {
        id: 'rafael-img-1',
        title: 'Impressos Premium',
        subtitle: 'Cartões e embalagens personalizadas',
        imageUrl: IMG_RAFAEL_PRINT,
      },
      {
        id: 'rafael-img-2',
        title: 'Materiais Promocionais',
        subtitle: 'Kits para campanhas e lançamentos',
        imageUrl: IMG_JULIANA_DESK,
      },
      {
        id: 'rafael-img-3',
        title: 'Cobertura de Eventos',
        subtitle: 'Backdrops, banners e sinalização',
        imageUrl: IMG_CARLOS_STUDIO,
      },
    ],
    services: [
      'Cartões de visita, panfletos e papelaria corporativa',
      'Banners, lonas, adesivos e sinalização de loja',
      'Embalagens e rótulos personalizados com entrega rápida',
    ],
  },
];

export function buildWhatsAppUrl(phone: string, message?: string): string {
  const digits = phone.replace(/\D/g, '');
  const fullNumber = digits.startsWith('55') ? digits : `55${digits}`;
  if (message) {
    return `https://wa.me/${fullNumber}?text=${encodeURIComponent(message)}`;
  }
  return `https://wa.me/${fullNumber}`;
}

export function getPartnerPhotos(partner: Partner): PartnerMediaItem[] {
  return partner.gallery.filter((item) => !item.kind || item.kind === 'photo');
}

export function getPartnerMessages(partner: Partner): PartnerMediaItem[] {
  return partner.gallery.filter((item) => item.kind === 'message');
}

export function getPartnerAudios(partner: Partner): PartnerMediaItem[] {
  return partner.gallery.filter((item) => item.kind === 'audio');
}

const STORAGE_KEY = 'anderson_programador_custom_partners_v1';
const OVERRIDES_STORAGE_KEY = 'anderson_programador_partner_overrides_v1';
const DELETED_STORAGE_KEY = 'anderson_programador_deleted_partners_v1';

export function loadDeletedPartnerIds(): string[] {
  try {
    const raw = localStorage.getItem(DELETED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

export function loadPartnerOverrides(): Record<string, Partner> {
  try {
    const raw = localStorage.getItem(OVERRIDES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, Partner>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function savePartnerOverrideLocally(partner: Partner): void {
  try {
    const overrides = loadPartnerOverrides();
    overrides[partner.id] = partner;
    localStorage.setItem(OVERRIDES_STORAGE_KEY, JSON.stringify(overrides));
  } catch {
    // Ignore storage quota errors
  }
}

export function markPartnerDeletedLocally(id: string): void {
  try {
    const currentDeleted = new Set(loadDeletedPartnerIds());
    currentDeleted.add(id);
    localStorage.setItem(
      DELETED_STORAGE_KEY,
      JSON.stringify(Array.from(currentDeleted))
    );

    const overrides = loadPartnerOverrides();
    if (overrides[id]) {
      delete overrides[id];
      localStorage.setItem(OVERRIDES_STORAGE_KEY, JSON.stringify(overrides));
    }

    const rawCustom = localStorage.getItem(STORAGE_KEY);
    if (rawCustom) {
      const custom = JSON.parse(rawCustom) as Partner[];
      if (Array.isArray(custom)) {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(custom.filter((p) => p.id !== id))
        );
      }
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function loadPartners(): Partner[] {
  try {
    const deletedIds = new Set(loadDeletedPartnerIds());
    const overrides = loadPartnerOverrides();
    const base = INITIAL_PARTNERS.filter((p) => !deletedIds.has(p.id)).map(
      (p) => overrides[p.id] ?? p
    );
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const custom = JSON.parse(raw) as Partner[];
    if (!Array.isArray(custom)) return base;
    const customResolved = custom
      .filter((p) => !deletedIds.has(p.id))
      .map((p) => overrides[p.id] ?? p);
    return [...base, ...customResolved];
  } catch {
    return INITIAL_PARTNERS;
  }
}

export function saveCustomPartners(partners: Partner[]): void {
  try {
    const customOnly = partners.filter((p) => p.isCustom);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customOnly));
  } catch {
    // Ignore storage quota errors
  }
}
