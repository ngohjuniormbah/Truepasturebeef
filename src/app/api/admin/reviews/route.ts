import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '../../../../lib/admin-auth';

const reviewSchema = z.object({
  author: z.string().trim().min(2).max(100),
  rating: z.number().int().min(1).max(5),
  quote: z.string().trim().min(10).max(1500),
  status: z.enum(['draft', 'published']),
}).strict();

function mapReview(row: Record<string, unknown>) {
  return { id: String(row.id), author: String(row.author), rating: Number(row.rating), quote: String(row.quote), status: String(row.status) };
}

export async function GET(request: Request) {
  const access = await requireAdmin(request);
  if (!access.ok) return access.response;
  const { data, error } = await access.supabase.from('reviews').select('*').order('created_at', { ascending: false });
  if (error) return NextResponse.json({ error: 'Reviews could not be loaded.' }, { status: 503 });
  return NextResponse.json((data ?? []).map((row) => mapReview(row as Record<string, unknown>)), { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  const access = await requireAdmin(request);
  if (!access.ok) return access.response;
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Enter valid review details.' }, { status: 400 }); }
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Check the review details and try again.' }, { status: 400 });
  const { data, error } = await access.supabase.from('reviews').insert({ id: randomUUID(), ...parsed.data }).select('*').single();
  if (error) return NextResponse.json({ error: 'The review could not be saved.' }, { status: 500 });
  return NextResponse.json(mapReview(data as Record<string, unknown>), { status: 201 });
}
