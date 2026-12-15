import { NextResponse } from 'next/server';
import { z } from 'zod';
import { allowRequest } from '../../../lib/rate-limit';
import { getSupabaseAdmin } from '../../../lib/supabase-server';

const inquirySchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(254),
    phone: z.string().trim().max(30).default(''),
    topic: z.enum(['Order Support', 'Wholesale & Restaurants', 'Ranch Sourcing', 'Custom Butcher Box']),
    message: z.string().trim().min(10).max(2000),
    website: z.string().max(0).optional(),
  })
  .strict();

export async function POST(request: Request) {
  let untrustedBody: unknown;
  try {
    const body = await request.text();
    if (body.length > 12000) {
      return NextResponse.json({ error: 'Your message is too long.' }, { status: 413 });
    }
    untrustedBody = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: 'Please submit a valid message.' }, { status: 400 });
  }

  const parsed = inquirySchema.safeParse(untrustedBody);
  if (!parsed.success || parsed.data.website) {
    return NextResponse.json({ error: 'Please check your message details and try again.' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: 'The contact form is not connected yet. Please email orders@truepasturebeefs.com.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  try {
    if (!(await allowRequest(supabase, request, 'inquiry'))) {
      return NextResponse.json({ error: 'Too many messages. Please wait and try again.' }, { status: 429 });
    }

    const { error } = await supabase.from('inquiries').insert({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      topic: parsed.data.topic,
      message: parsed.data.message,
      status: 'new',
    });
    if (error) throw error;

    return NextResponse.json({ ok: true }, { status: 201, headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json(
      { error: 'We could not save your message just now. Please email orders@truepasturebeefs.com.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
