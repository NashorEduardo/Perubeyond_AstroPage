import { defineMiddleware } from 'astro:middleware';
import { isAuthenticated } from './lib/auth';

export const onRequest = defineMiddleware(async (context, next) => {
  const pathname = context.url.pathname;

  // Normalizar ruta sin barra final
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  // Proteger rutas /admin/* excepto la pantalla de login
  if (cleanPath.startsWith('/admin') && cleanPath !== '/admin/login') {
    const auth = await isAuthenticated(context.request);
    if (!auth) {
      return context.redirect('/admin/login/');
    }
  }

  // Si ya está autenticado e intenta acceder a /admin/login, redirigir al panel
  if (cleanPath === '/admin/login') {
    const auth = await isAuthenticated(context.request);
    if (auth) {
      return context.redirect('/admin/');
    }
  }

  // Proteger endpoints de la API /api/admin/* excepto /api/admin/auth
  if (cleanPath.startsWith('/api/admin') && cleanPath !== '/api/admin/auth') {
    const auth = await isAuthenticated(context.request);
    if (!auth) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'No autorizado. Por favor inicia sesión.',
        }),
        {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
  }

  const response = await next();
  return withTrailingSlashLinks(response);
});

// ─────────────────────────────────────────────────────────────────────────────
// Enlaces internos siempre con barra final.
// La versión oficial (canónica) de cada página termina en "/". Si en el HTML
// hay enlaces a "/es/tours/x" (sin barra), Google descubre dos URLs para la
// misma página y deja una fuera del índice. Aquí normalizamos todos los
// enlaces internos de idioma (/es, /en, /pt), relativos o absolutos, antes de
// entregar el HTML (también en las páginas pre-renderizadas del build).
// ─────────────────────────────────────────────────────────────────────────────
const INTERNAL_LINK =
  /(["'])((?:https:\/\/www\.perubeyond\.com)?\/(?:es|en|pt)(?:\/[^"'#?\s<>]*)?)(?=[#?"'])/g;

function addSlash(_m: string, quote: string, url: string): string {
  if (url.endsWith('/')) return quote + url;
  const last = url.slice(url.lastIndexOf('/') + 1);
  if (last.includes('.')) return quote + url; // archivos (.webp, .pdf, ...)
  return `${quote}${url}/`;
}

async function withTrailingSlashLinks(response: Response): Promise<Response> {
  const type = response.headers.get('content-type') || '';
  if (!type.includes('text/html')) return response;
  const html = await response.text();
  const fixed = html.replace(INTERNAL_LINK, addSlash);
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  return new Response(fixed, { status: response.status, statusText: response.statusText, headers });
}
