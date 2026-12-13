/**
 * Módulo de Seguridad Anti-XSS (OWASP Top 10)
 * Escapa caracteres peligrosos en entradas de usuario y valida URLs seguras.
 */

const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
  '/': '&#x2F;',
};

export function sanitizeText(input) {
  if (typeof input !== 'string') return '';
  return input.replace(/[&<>"'/]/g, (char) => HTML_ESCAPE_MAP[char]);
}

export function isValidSafeUrl(urlString) {
  if (!urlString) return false;
  try {
    const parsed = new URL(urlString);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
