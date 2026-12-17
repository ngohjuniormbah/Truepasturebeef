import photos from '../../../../data/cutPhotos.json';

export const dynamic = 'force-static';
export const dynamicParams = false;
const files = new Map(Object.entries(photos).map(([slug, data]) => [slug + '.webp', data]));

export function generateStaticParams() {
  return Array.from(files.keys(), (file) => ({ file }));
}

export async function GET(_request: Request, context: { params: Promise<{ file: string }> }) {
  const { file } = await context.params;
  const data = files.get(file);
  if (!data) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(Buffer.from(data, 'base64')), {
    headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=86400' },
  });
}
