import { createHash } from 'node:crypto';
import sharp from 'sharp';
import catalog from '../../../../../public/images/available/catalog.json';

export const dynamic = 'force-static';
export const dynamicParams = false;
const filename = (name: string) => name.toLowerCase().replaceAll(' ', '-') + '.webp';
type Photo = { name: string; title?: string; pexels?: number; start?: number; length?: number; crop?: number[] };
const photos: Photo[] = catalog.photos;
export function generateStaticParams() {
  return photos.filter(p => p.pexels || p.title || p.start).map(p => ({ file: filename(p.name) }));
}

function sources(photo: Photo): string[] {
  if (photo.pexels) return ['https://images.pexels.com/photos/' + photo.pexels + '/pexels-photo-' + photo.pexels + '.jpeg?auto=compress&cs=tinysrgb&w=1400'];
  const title = photo.title!.replaceAll(' ', '_');
  const hash = createHash('md5').update(title).digest('hex');
  const path = hash[0] + '/' + hash.slice(0, 2) + '/' + encodeURIComponent(title);
  const base = 'https://upload.wikimedia.org/wikipedia/commons/';
  return [base + 'thumb/' + path + '/960px-' + encodeURIComponent(title), base + path];
}

export async function GET(_request: Request, context: { params: Promise<{ file: string }> }) {
  const { file } = await context.params;
  const photo = photos.find(p => filename(p.name) === file && (p.pexels || p.title || p.start));
  if (!photo) return new Response(null, { status: 404 });
  if (photo.start && photo.length) {
    const end = photo.start + photo.length;
    const response = await fetch(catalog.guide, { headers: { Range: 'bytes=' + photo.start + '-' + (end - 1) }, signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error('Poultry photo guide returned ' + response.status);
    const buffer = Buffer.from(await response.arrayBuffer());
    const img = sharp(response.status === 206 ? buffer : buffer.subarray(photo.start, end));
    if (photo.crop) {
      const [left, top, width, height] = photo.crop;
      img.extract({ left, top, width, height });
    }
    const webp = await img.resize({width: 900,height: 800,fit: 'inside',withoutEnlargement: true}).webp({quality: 85}).toBuffer();
    return new Response(new Uint8Array(webp), {headers: {'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=86400'}});
  }
  const urls = sources(photo);
  for (const url of urls) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (!res.ok) continue;
      const webp = await sharp(Buffer.from(await res.arrayBuffer())).rotate().resize({ width: 1400, height: 1500, fit: 'inside', withoutEnlargement: true }).webp({ quality: 85 }).toBuffer();
      return new Response(new Uint8Array(webp), { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=86400' } });
    } catch { continue; }
  }
  return Response.redirect(urls[urls.length - 1], 307);
}
