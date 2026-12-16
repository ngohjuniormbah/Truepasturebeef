import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '../../../../../lib/admin-auth';
import { productFromRow, productToRow } from '../../../../../lib/catalog-data';

const categories = ['Steaks', 'Ground & Burgers', 'Roasts & Brisket', 'Pasture Boxes', 'Pasture Chicken'] as const;
const productSchema = z.object({
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().trim().min(2).max(140),
  category: z.enum(categories),
  cutType: z.string().trim().min(2).max(100),
  weightOz: z.number().positive().max(5000),
  weightLabel: z.string().trim().min(1).max(80),
  priceCents: z.number().int().min(0).max(10000000),
  stock: z.number().int().min(0).max(100000),
  agingDays: z.number().int().min(0).max(365),
  ranchOrigin: z.string().trim().min(2).max(120),
  shortDescription: z.string().trim().min(5).max(220),
  description: z.string().trim().min(10).max(3000),
  cookingGuide: z.string().trim().min(10).max(2000),
  imageUrl: z.string().trim().min(1).max(1000),
  featured: z.boolean(),
  inStock: z.boolean(),
}).strict();

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const access = await requireAdmin(request);
  if (!access.ok) return access.response;
  const { id } = await context.params;
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Enter valid product details.' }, { status: 400 }); }
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Check the product details and try again.' }, { status: 400 });

  try {
    const { data, error } = await access.supabase.from('products').update({ ...productToRow(parsed.data), updated_at: new Date().toISOString() }).eq('id', id).select('*').maybeSingle();
    if (error) {
      if (error.code === '23505') return NextResponse.json({ error: 'A product already uses that URL slug.' }, { status: 409 });
      throw error;
    }
    if (!data) return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    return NextResponse.json(productFromRow(data as Record<string, unknown>), { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'The product could not be updated.' }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const access = await requireAdmin(request);
  if (!access.ok) return access.response;
  const { id } = await context.params;
  const { error, count } = await access.supabase.from('products').delete({ count: 'exact' }).eq('id', id);
  if (error) return NextResponse.json({ error: 'The product could not be deleted.' }, { status: 500 });
  if (!count) return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
