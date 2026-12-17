import { createHash } from 'node:crypto';
import sharp from 'sharp';
import catalog from '../../../../../public/images/available/catalog.json';

export const dynamic = 'force-static';
export const dynamicParams = false;
const filename = (name: string) => name.toLowerCase().replaceAll(' ', '-') + '.webp';
export function generateStaticParams() {
  return catalog.photos.map(photo => ({ file: filename(photo.name) }));
}

async function readImage(url: string, range?: string) {
  const headers: Record<string, string> = { 'User-Agent': 'TruePastureBeefCatalog/1.0 (https://www.truepasturebeef.org/contact)' };
  if (range) headers.Range = range;
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(25000) });
  if (!response.ok) throw new Error('Image source returned HTTP ' + response.status);
  return { buffer: Buffer.from(await response.arrayBuffer()), partial: response.status === 206 };
}

export async function GET(_request: Request, context: { params: Promise<{ file: string }> }) {
  const { file } = await context.params;
  const photo = catalog.photos.find(cut => filename(cut.name) === file);
  if (!photo) return new Response(null, { status: 404 });
  let data: Buffer;
  if (photo.title) {
    const title = photo.title.replaceAll(' ', '_');
    const hash = createHash('md5').update(title).digest('hex');
    const path = hash[0] + '/' + hash.slice(0, 2) + '/' + encodeURIComponent(title);
    const base = 'https://upload.wikimedia.org/wikipedia/commons/';
    const original = base + path;
    try {
      data = (await readImage(base + 'thumb/' + path + '/960px-' + encodeURIComponent(title))).buffer;
    } catch {
      try { data = (await readImage(original)).buffer; }
      catch { return Response.redirect(original, 307); }
    }
  } else {
    // The guide stores these photographs as standalone JPEG streams.
    const start = photo.start!;
    const end = start + photo.length!;
    const result = await readImage(catalog.guide, 'bytes=' + start + '-' + (end - 1));
    data = result.partial ? result.buffer : result.buffer.subarray(start, end);
  }
  const image = sharp(data);
  if (photo.crop) {
    const [left, top, width, height] = photo.crop;
    image.extract({ left, top, width, height });
  }
  const webp = await image.resize({ width: 900, height: 800, fit: 'inside', withoutEnlargement: true }).webp({ quality: 83 }).toBuffer();
  return new Response(new Uint8Array(webp), { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=86400' } });
}
