/**
 * Reseñas reales de Google para Peru Beyond.
 *
 * Si la variable de entorno GOOGLE_PLACES_API_KEY está configurada (en Vercel:
 * Settings → Environment Variables), en cada build se consulta la API de
 * Google Places (New) y se muestran la calificación, el total de reseñas y las
 * reseñas más relevantes tal como aparecen en Google. Si no hay clave o la
 * consulta falla, el sitio usa un respaldo sin cifras inventadas.
 *
 * Requisitos de la clave: tener habilitada "Places API (New)" en Google Cloud.
 */

export const GOOGLE_PLACE_ID = 'ChIJK_vMJWBfiioRH9_2oYWbNhY';
/** Perfil público de reseñas de Peru Beyond en Google (enlace del negocio). */
export const GOOGLE_REVIEWS_URL = 'https://share.google/T7LaqaNtLVelYQJJU';
export const GOOGLE_WRITE_REVIEW_URL = `https://search.google.com/local/writereview?placeid=${GOOGLE_PLACE_ID}`;

export interface GoogleReview {
  name: string;
  photo: string | null;
  rating: number;
  time: string;
  text: string;
  url: string | null;
}

export interface GoogleReviewsData {
  rating: number | null;
  count: number | null;
  reviews: GoogleReview[];
}

type Lang = 'es' | 'en' | 'pt';

function getKey(): string {
  try {
    if (typeof process !== 'undefined' && process.env?.GOOGLE_PLACES_API_KEY) return process.env.GOOGLE_PLACES_API_KEY;
  } catch {}
  // @ts-ignore
  return (import.meta.env?.GOOGLE_PLACES_API_KEY as string) || '';
}

const cache = new Map<Lang, Promise<GoogleReviewsData | null>>();

async function fetchReviews(lang: Lang): Promise<GoogleReviewsData | null> {
  const key = getKey();
  if (!key || key.includes('TU_API_KEY')) return null;
  const languageCode = lang === 'pt' ? 'pt-BR' : lang;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${GOOGLE_PLACE_ID}?languageCode=${languageCode}`, {
      headers: {
        'X-Goog-Api-Key': key,
        'X-Goog-FieldMask': 'rating,userRatingCount,reviews',
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      console.warn(`[googleReviews] Places API respondió ${res.status}; se usa el respaldo.`);
      return null;
    }
    const data: any = await res.json();
    const reviews: GoogleReview[] = (data.reviews ?? [])
      .map((r: any) => ({
        name: r.authorAttribution?.displayName ?? '',
        photo: r.authorAttribution?.photoUri ?? null,
        rating: Number(r.rating ?? 0),
        time: r.relativePublishTimeDescription ?? '',
        text: (r.text?.text ?? r.originalText?.text ?? '').trim(),
        url: r.googleMapsUri ?? r.authorAttribution?.uri ?? null,
      }))
      .filter((r: GoogleReview) => r.name && r.text);
    return {
      rating: typeof data.rating === 'number' ? data.rating : null,
      count: typeof data.userRatingCount === 'number' ? data.userRatingCount : null,
      reviews,
    };
  } catch (err) {
    console.warn('[googleReviews] No se pudo consultar Google Places; se usa el respaldo.', err);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Una sola consulta por idioma y por build. */
export function getGoogleReviews(lang: Lang): Promise<GoogleReviewsData | null> {
  if (!cache.has(lang)) cache.set(lang, fetchReviews(lang));
  return cache.get(lang)!;
}
