import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '../../../../../lib/admin-auth';

const schema = z.object({ status: z.enum(['pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled']) }).strict();

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const access = await requireAdmin(request);
  if (!access.ok) return access.response;
  const { id } = await context.params;
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Choose a valid order status.' }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Choose a valid order status.' }, { status: 400 });
  const { data, error } = await access.supabase.from('orders').update({ status: parsed.data.status }).eq('id', id).select('id, status').maybeSingle();
  if (error) return NextResponse.json({ error: 'The order status could not be updated.' }, { status: 500 });
  if (!data) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  return NextResponse.json({ id: data.id, status: data.status });
}
