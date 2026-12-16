import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../../lib/admin-auth';

export const runtime = 'nodejs';

const extensions: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

function hasValidImageSignature(bytes: Uint8Array, contentType: string) {
  if (contentType === 'image/jpeg') return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (contentType === 'image/png') return bytes.slice(0, 8).join(',') === '137,80,78,71,13,10,26,10';
  if (contentType === 'image/webp') {
    return bytes.slice(0, 4).toString() === '82,73,70,70' && bytes.slice(8, 12).toString() === '87,69,66,80';
  }
  return false;
}

export async function POST(request: Request) {
  const access = await requireAdmin(request);
  if (!access.ok) return access.response;
  let form: FormData;
  try { form = await request.formData(); } catch { return NextResponse.json({ error: 'Choose an image file.' }, { status: 400 }); }
  const file = form.get('file');
  if (!(file instanceof File)) return NextResponse.json({ error: 'Choose an image file.' }, { status: 400 });
  const extension = extensions[file.type];
  if (!extension || file.size <= 0 || file.size > 5 * 1024 * 1024) {
    return NextResponse.json({ error: 'Use a JPEG, PNG, or WebP image up to 5 MB.' }, { status: 400 });
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!hasValidImageSignature(bytes, file.type)) {
    return NextResponse.json({ error: 'The file contents do not match a supported image format.' }, { status: 400 });
  }
  const path = `${access.userId}/${randomUUID()}.${extension}`;
  const { error } = await access.supabase.storage.from('product-images').upload(path, bytes, {
    contentType: file.type,
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) return NextResponse.json({ error: 'Image upload failed. Check the Supabase storage setup.' }, { status: 500 });
  const { data } = access.supabase.storage.from('product-images').getPublicUrl(path);
  return NextResponse.json({ imageUrl: data.publicUrl }, { status: 201, headers: { 'Cache-Control': 'no-store' } });
}
