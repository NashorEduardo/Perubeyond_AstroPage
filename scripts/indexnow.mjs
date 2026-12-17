/**
 * IndexNow: avisa automáticamente a Bing, Yandex, Seznam, Naver y otros
 * buscadores cada vez que Vercel publica el sitio en producción.
 *
 * - Solo corre en builds de producción de Vercel (VERCEL_ENV=production).
 * - Envía todas las URLs del sitemap (máx. 10.000 por envío).
 * - Nunca rompe el build: si falla, solo deja un aviso en el log.
 * - La clave pública está en public/<KEY>.txt (IndexNow la verifica ahí).
 *
 * Google NO usa IndexNow: para Google sigue valiendo el sitemap enviado en
 * Search Console.
 *
 * Para desactivarlo: variable de entorno INDEXNOW_DISABLE=1 en Vercel.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const INDEXNOW_KEY = 'b4a900c27b28fe785678c535197df295';

export default function indexNow({ site }) {
  const host = new URL(site).host;
  return {
    name: 'peru-beyond-indexnow',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        if (process.env.VERCEL_ENV !== 'production' || process.env.INDEXNOW_DISABLE === '1') {
          logger.info('IndexNow: omitido (no es un build de producción).');
          return;
        }
        try {
          const outDir = fileURLToPath(dir);
          const files = fs.readdirSync(outDir).filter((f) => /^sitemap-\d+\.xml$/.test(f));
          const urls = [];
          for (const f of files) {
            const xml = fs.readFileSync(path.join(outDir, f), 'utf-8');
            for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) urls.push(m[1]);
          }
          if (urls.length === 0) {
            logger.warn('IndexNow: no se encontraron URLs en el sitemap.');
            return;
          }
          const res = await fetch('https://api.indexnow.org/indexnow', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
            body: JSON.stringify({
              host,
              key: INDEXNOW_KEY,
              keyLocation: `${site.replace(/\/$/, '')}/${INDEXNOW_KEY}.txt`,
              urlList: urls.slice(0, 10000),
            }),
            signal: AbortSignal.timeout(15000),
          });
          logger.info(`IndexNow: ${urls.length} URLs enviadas → HTTP ${res.status}`);
        } catch (err) {
          logger.warn(`IndexNow: no se pudo enviar (${err?.message ?? err}). El sitio se publica igual.`);
        }
      },
    },
  };
}
