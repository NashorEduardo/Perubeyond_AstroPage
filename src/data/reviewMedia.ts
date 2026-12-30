/**
 * Imágenes para las tarjetas de reseñas (Google y TripAdvisor).
 *
 * Cada reseña muestra una foto del LUGAR que el viajero menciona (Humantay,
 * Maras, Sillustani…), tomada de nuestra propia galería, con una etiqueta del
 * destino y enlace al tour. No se presentan como fotos del cliente.
 *
 * Si un viajero subió fotos reales a Google/TripAdvisor, se pueden poner en
 * public/images/resenas/ y listarlas en el campo `photos` de la reseña: se
 * muestran aparte, como "Fotos del viajero", y se abren en grande al tocarlas.
 */
export type Lang = 'es' | 'en' | 'pt';

export type PlaceKey =
  | 'humantay'
  | 'maras'
  | 'cityTour'
  | 'machupicchu'
  | 'montana'
  | 'valleSagrado'
  | 'sillustani'
  | 'arequipa'
  | 'cusco'
  | 'food'
  | 'peruBeyond';

interface Place {
  img: string;
  /** Fotos alternativas para que tarjetas seguidas no repitan la misma imagen */
  alts?: string[];
  label: Record<Lang, string>;
  /** Ruta del tour sin idioma, p. ej. 'cusco/maras-moray-salineras-tour' */
  tour?: string;
}

export const places: Record<PlaceKey, Place> = {
  humantay: {
    img: '/images/Laguna_Humantay/FT 37.webp',
    label: { es: 'Laguna Humantay', en: 'Humantay Lake', pt: 'Lagoa Humantay' },
    tour: 'cusco/trekking-laguna-humantay-full-day',
  },
  maras: {
    img: '/images/Maras/F3.webp',
    label: { es: 'Salineras de Maras', en: 'Maras Salt Mines', pt: 'Salinas de Maras' },
    tour: 'cusco/maras-moray-salineras-tour',
  },
  cityTour: {
    img: '/images/Cuzco/FT5.webp',
    label: { es: 'City Tour Cusco', en: 'Cusco City Tour', pt: 'City Tour Cusco' },
    tour: 'cusco/city-tour-cusco-qoricancha-4-ruinas',
  },
  machupicchu: {
    img: '/images/Machupicchu/FT 8.webp',
    label: { es: 'Machu Picchu', en: 'Machu Picchu', pt: 'Machu Picchu' },
    tour: 'cusco/machu-picchu-full-day-tour',
  },
  montana: {
    img: '/itinerario/7COLORES/7colores22.webp',
    label: { es: 'Montaña de 7 Colores', en: 'Rainbow Mountain', pt: 'Montanha das 7 Cores' },
    tour: 'cusco/trekking-montana-7-colores',
  },
  valleSagrado: {
    img: '/images/ValleSagrado/ollantaytambo-2.webp',
    label: { es: 'Valle Sagrado', en: 'Sacred Valley', pt: 'Vale Sagrado' },
    tour: 'cusco/valle-sagrado-full-day-almuerzo-buffet',
  },
  sillustani: {
    img: '/images/Sillustani/FT 5.webp',
    label: { es: 'Sillustani, Puno', en: 'Sillustani, Puno', pt: 'Sillustani, Puno' },
  },
  arequipa: {
    img: '/images/Blog/como-organizar-un-viaje-a-peru-por-primera-vez/04-arequipa-plaza-armas-volcan-misti.webp',
    label: { es: 'Arequipa', en: 'Arequipa', pt: 'Arequipa' },
  },
  cusco: {
    img: '/images/Cuzco/cusco.webp',
    label: { es: 'Cusco', en: 'Cusco', pt: 'Cusco' },
  },
  food: {
    img: '/images/Actividades/Platillo_01.webp',
    label: { es: 'Gastronomía cusqueña', en: 'Cusco cuisine', pt: 'Gastronomia cusquenha' },
  },
  peruBeyond: {
    img: '/images/Laguna_Humantay/FT 34.webp',
    alts: [
      '/images/Montaña_de_7_colores/DSC03130.webp',
      '/images/Machupicchu/IMG_7715.webp',
      '/images/Cuzco/FT1.webp',
    ],
    label: { es: 'Viaje con Peru Beyond', en: 'Trip with Peru Beyond', pt: 'Viagem com a Peru Beyond' },
  },
};

/** Orden importa: lo más específico primero. */
const keywordRules: [RegExp, PlaceKey][] = [
  [/humantay/i, 'humantay'],
  [/maras|salinera|moray/i, 'maras'],
  [/sillustani|puno|titicaca|uros/i, 'sillustani'],
  [/arequipa|yanahuara|colca/i, 'arequipa'],
  [/machu\s*picchu|machupicchu|aguas calientes/i, 'machupicchu'],
  [/vinicunca|7 colores|siete colores|rainbow|arco\s*[ií]ris|palcoyo/i, 'montana'],
  [/valle sagrado|sacred valley|vale sagrado|pisac|ollantaytambo|chinchero/i, 'valleSagrado'],
  [/qo?ri\s*k?c?ancha|sacsayhuam|city tour/i, 'cityTour'],
  [/comida|food|sabor|gastronom/i, 'food'],
  [/cusco|cuzco/i, 'cusco'],
];

export function placeFromText(text: string): PlaceKey {
  for (const [re, key] of keywordRules) if (re.test(text)) return key;
  return 'peruBeyond';
}

export interface ReviewMedia {
  img: string;
  label: string;
  tourHref: string | null;
}

export function reviewMedia(lang: Lang, text: string, place?: PlaceKey, index = 0): ReviewMedia {
  const p = places[place ?? placeFromText(text)];
  const pool = [p.img, ...(p.alts ?? [])];
  return {
    img: encodeURI(pool[index % pool.length]),
    label: p.label[lang],
    tourHref: p.tour ? `/${lang}/tours/${p.tour}/` : null,
  };
}

export const reviewCopy: Record<Lang, { viewTour: string; travelerPhotos: string; close: string; photoOf: string }> = {
  es: { viewTour: 'Ver tour', travelerPhotos: 'Fotos del viajero', close: 'Cerrar', photoOf: 'Foto de' },
  en: { viewTour: 'View tour', travelerPhotos: 'Traveler photos', close: 'Close', photoOf: 'Photo by' },
  pt: { viewTour: 'Ver passeio', travelerPhotos: 'Fotos do viajante', close: 'Fechar', photoOf: 'Foto de' },
};
