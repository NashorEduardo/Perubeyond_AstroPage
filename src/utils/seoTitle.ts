// Arma el <title> SEO para que Google lo muestre completo (~60 caracteres).
// 1. Si "título | Peru Beyond" cabe, se usa tal cual.
// 2. Si el título es largo y tiene "Tema: subtítulo", se usa solo el tema
//    (la palabra clave principal), con la marca si cabe.
// 3. Si no, se deja el título sin la marca.
// El H1 de la página no cambia: esto solo afecta al <title>.
const BRAND = ' | Peru Beyond';
const MAX = 60;

export function seoTitle(base: string, max = MAX): string {
  const t = base.trim().replace(/\s+/g, ' ');
  if (/peru beyond/i.test(t)) return t;
  if ((t + BRAND).length <= max) return t + BRAND;
  if (t.length > max) {
    const head = t.split(/:\s| — | \| /)[0].trim();
    if (head !== t && head.length >= 25) {
      return (head + BRAND).length <= max ? head + BRAND : head;
    }
  }
  return t;
}
