import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '../../../../../lib/admin-auth';

const reviewSchema = z.object({
  author: z.string().trim().min(2).max(100),
  rating: z.number().int().min(1).max(5),
  quote: z.string().trim().min(10).max(1500),
  status: z.enum(['draft', 'published']),
}).strict();

function mapReview(row: Record<string, unknown>) {
  return { id: String(row.id), author: String(row.author), rating: Number(row.rating), quote: String(row.quote), status: String(row.status) };
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const access = await requireAdmin(request);
  if (!access.ok) return access.response;
  const { id } = await context.params;
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Enter valid review details.' }, { status: 400 }); }
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Check the review details and try again.' }, { status: 400 });
  const { data, error } = await access.supabase.from('reviews').update({ ...parsed.data, updated_at: new Date().toISOString() }).eq('id', id).select('*').maybeSingle();
  if (error) return NextResponse.json({ error: 'The review could not be updated.' }, { status: 500 });
  if (!data) return NextResponse.json({ error: 'Review not found.' }, { status: 404 });
  return NextResponse.json(mapReview(data as Record<string, unknown>));
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const access = await requireAdmin(request);
  if (!access.ok) return access.response;
  const { id } = await context.params;
  const { error, count } = await access.supabase.from('reviews').delete({ count: 'exact' }).eq('id', id);
  if (error) return NextResponse.json({ error: 'The review could not be deleted.' }, { status: 500 });
  if (!count) return NextResponse.json({ error: 'Review not found.' }, { status: 404 });
  return NextResponse.json({ ok: true });
}
