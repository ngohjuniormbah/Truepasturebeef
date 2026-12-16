import { NextResponse } from 'next/server';
import { requireAdmin } from '../../../../lib/admin-auth';

export async function GET(request: Request) {
  const access = await requireAdmin(request);
  if (!access.ok) return access.response;
  const { data, error } = await access.supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(250);
  if (error) return NextResponse.json({ error: 'Orders could not be loaded.' }, { status: 503 });
  const orders = (data ?? []).map((row) => ({
    id: String(row.id),
    orderNumber: String(row.order_number),
    customerName: String(row.customer_name),
    customerEmail: String(row.customer_email),
    customerPhone: String(row.customer_phone),
    shippingAddress: String(row.shipping_address),
    city: String(row.city),
    state: String(row.state),
    zipCode: String(row.zip_code),
    deliveryNotes: String(row.delivery_notes ?? ''),
    items: row.items,
    subtotalCents: Number(row.subtotal_cents),
    shippingCents: Number(row.shipping_cents),
    totalCents: Number(row.total_cents),
    status: String(row.status),
    paymentMethod: String(row.payment_method),
    createdAt: String(row.created_at),
  }));
  return NextResponse.json(orders, { headers: { 'Cache-Control': 'no-store' } });
}
