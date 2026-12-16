import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { loadCatalog } from '../../../lib/catalog-data';
import { allowRequest } from '../../../lib/rate-limit';
import { getSupabaseAdmin } from '../../../lib/supabase-server';

const orderSchema = z
  .object({
    customerName: z.string().trim().min(2).max(100),
    customerEmail: z.string().trim().email().max(254),
    customerPhone: z.string().trim().min(7).max(30),
    shippingAddress: z.string().trim().min(5).max(180),
    city: z.string().trim().min(2).max(100),
    state: z.string().trim().regex(/^[A-Z]{2}$/),
    zipCode: z.string().trim().regex(/^[A-Za-z0-9 -]{5,12}$/),
    deliveryNotes: z.string().trim().max(300).default(''),
    items: z
      .array(
        z.object({
          productId: z.string().trim().min(1).max(100),
          quantity: z.number().int().min(1).max(25),
        })
      )
      .min(1)
      .max(20),
    paymentMethod: z.enum(['CashApp', 'Apple Pay', 'Zelle', 'Chime']),
    website: z.string().max(0).optional(),
  })
  .strict();

export async function POST(request: Request) {
  let untrustedBody: unknown;
  try {
    const body = await request.text();
    if (body.length > 16000) {
      return NextResponse.json({ error: 'Your order details are too long.' }, { status: 413 });
    }
    untrustedBody = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: 'Please submit a valid order.' }, { status: 400 });
  }

  const parsed = orderSchema.safeParse(untrustedBody);
  if (!parsed.success || parsed.data.website) {
    return NextResponse.json({ error: 'Please check your order details and try again.' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: 'Online ordering is not connected yet. Please email orders@truepasturebeefs.com for help.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  try {
    if (!(await allowRequest(supabase, request, 'order'))) {
      return NextResponse.json({ error: 'Too many order attempts. Please wait and try again.' }, { status: 429 });
    }

    const productById = new Map((await loadCatalog(supabase)).map((product) => [product.id, product]));
    const quantityByProductId = new Map<string, number>();
    for (const { productId, quantity } of parsed.data.items) {
      quantityByProductId.set(productId, (quantityByProductId.get(productId) || 0) + quantity);
    }
    const items = [...quantityByProductId].map(([productId, quantity]) => {
      const product = productById.get(productId);
      if (!product || !product.inStock || product.stock < quantity) {
        throw new Error('One or more requested cuts are no longer available.');
      }
      return {
        productId: product.id,
        name: product.name,
        weightLabel: product.weightLabel,
        priceCents: product.priceCents,
        quantity,
      };
    });
    const subtotalCents = items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
    const shippingCents = subtotalCents >= 17500 ? 0 : 1800;
    const totalCents = subtotalCents + shippingCents;
    const orderNumber = `TPB-${new Date().getUTCFullYear()}-${randomUUID().slice(0, 8).toUpperCase()}`;
    const { error } = await supabase.from('orders').insert({
      order_number: orderNumber,
      customer_name: parsed.data.customerName,
      customer_email: parsed.data.customerEmail,
      customer_phone: parsed.data.customerPhone,
      shipping_address: parsed.data.shippingAddress,
      city: parsed.data.city,
      state: parsed.data.state,
      zip_code: parsed.data.zipCode,
      delivery_notes: parsed.data.deliveryNotes,
      items,
      subtotal_cents: subtotalCents,
      shipping_cents: shippingCents,
      total_cents: totalCents,
      status: 'pending',
      payment_method: parsed.data.paymentMethod,
    });
    if (error) throw error;

    return NextResponse.json({ orderNumber }, { status: 201, headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof Error && error.message === 'One or more requested cuts are no longer available.') {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    return NextResponse.json(
      { error: 'We could not save your order just now. Please try again or email orders@truepasturebeefs.com.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
