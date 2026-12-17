/**
 * Ajusta una meta descripción al largo que Google muestra completo (~155–160
 * caracteres). Corta preferiblemente al final de una frase; si no hay una
 * frase razonable, corta en el último espacio y añade "…".
 */
export function fitMeta(text: string, max = 158): string {
  const clean = (text ?? '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const slice = clean.slice(0, max);
  const sentenceEnd = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('? '), slice.lastIndexOf('! '));
  if (sentenceEnd >= 90) return slice.slice(0, sentenceEnd + 1).trim();
  const cut = slice.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[\s,;:·–—-]+$/, '');
  return `${cut}…`;
}
