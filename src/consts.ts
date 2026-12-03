export const WHATSAPP = 'https://wa.me/526251104332';
export const INSTAGRAM = 'https://www.instagram.com/nuecery_cuauhtemoc/';

export function orderLink(name: string) {
  return `${WHATSAPP}?text=${encodeURIComponent(`Hola, me interesa: ${name}.`)}`;
}

// Hoja de Google publicada como TSV (Archivo → Compartir → Publicar en la web)
const SHEET = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vR4969xH0Hn3jXpDb43rWAZwyJsEBIsVBdtBghzNf57D5kjW3KV58Tlexc6JOColLkShQipD0MhmAXS/pub?single=true&output=tsv';
export const SHEET_PRODUCTOS = `${SHEET}&gid=0`;
export const SHEET_PUNTOS = `${SHEET}&gid=78450454`;
