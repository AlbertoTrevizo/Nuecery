import type { ImageMetadata } from 'astro';

const localImages = import.meta.glob<{ default: ImageMetadata }>('./assets/images/*', { eager: true });

// Lee una pestaña publicada como TSV. Falla el build si no se puede leer,
// así Netlify conserva la versión anterior en vez de publicar una web vacía.
export async function loadSheet(url: string): Promise<Record<string, string>[]> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`No se pudo leer la hoja (${res.status}): ${url}`);
  const [header, ...rows] = (await res.text())
    .split(/\r?\n/)
    .filter(line => line.trim())
    .map(line => line.split('\t').map(cell => cell.trim()));
  return rows
    .map(row => Object.fromEntries(header.map((key, i) => [key, row[i] ?? ''])))
    .filter(row => row.nombre && row.activo?.toLowerCase() !== 'no');
}

// Tamaños de un producto con su precio (null si la hoja no lo trae). Los precios van en el mismo
// orden que las presentaciones. Un producto sin presentaciones se pide sin tamaño.
export function parseSizes(row: Record<string, string>): { size: string; price: number | null }[] {
  const precios = (row.precios ?? '').split(',').map(p => Number(p.replace(/[^\d.]/g, '')) || null);
  const sizes = row.presentaciones.split(',').map((s, i) => ({ size: s.trim(), price: precios[i] ?? null })).filter(s => s.size);
  return sizes.length ? sizes : [{ size: '', price: precios[0] ?? null }];
}

// Saca la latitud y longitud de un link de Google Maps. Los links cortos (maps.app.goo.gl)
// redirigen a la URL completa, que trae el lugar como !3d<lat>!4d<lng>.
// Si no se encuentran, regresa null y ese punto solo no sale en el mapa.
export async function mapCoords(link: string): Promise<[number, number] | null> {
  let url = link;
  if (!/!3d|@-?\d/.test(url)) {
    const res = await fetch(link, { redirect: 'manual' }).catch(() => null);
    url = res?.headers.get('location') ?? '';
  }
  const m = url.match(/!3d(-?[\d.]+)!4d(-?[\d.]+)/) ?? url.match(/@(-?[\d.]+),(-?[\d.]+)/);
  return m ? [Number(m[1]), Number(m[2])] : null;
}

const cutouts = import.meta.glob<{ default: ImageMetadata }>('./assets/images/recortes/*.webp', { eager: true });

// Versión sin fondo de una foto local, si existe: nuez-corazon.jpg → recortes/nuez-corazon.webp
export function resolveCutout(foto: string, size?: string): ImageMetadata | undefined {
  if (size !== undefined && size !== '1 kg' && size !== '500 gr') return;
  const suffix = size ? '-' + size.replace(' ', '') : '';
  return cutouts[`./assets/images/recortes/${foto.replace(/\.\w+$/, '')}${suffix}.webp`]?.default;
}

const LOGO = '/images/nuecery-logo.png';

// Devuelve una imagen local (se optimiza con <Image>) o una URL (se muestra con <img>).
// Las URLs no se descargan en el build, así un link roto no impide publicar.
export function resolveImage(foto: string): ImageMetadata | string {
  const drive = foto.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*id=)([\w-]+)/);
  if (drive) return `https://lh3.googleusercontent.com/d/${drive[1]}=w720`;
  if (/^https?:\/\//.test(foto)) return foto;
  const local = localImages[`./assets/images/${foto}`];
  if (foto && !local) console.warn(`[sheets] No existe la foto "${foto}" en src/assets/images, se usa el logo.`);
  return local?.default ?? LOGO;
}

