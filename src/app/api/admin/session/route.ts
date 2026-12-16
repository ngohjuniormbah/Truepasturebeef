import { NextResponse } from 'next/server';
import { z } from 'zod';
import { allowRequest } from '../../../../lib/rate-limit';
import { createAdminSession, requireAdmin, setAdminSessionCookie, validateAdminCredentials, ADMIN_SESSION_COOKIE } from '../../../../lib/admin-auth';
import { getSupabaseAdmin } from '../../../../lib/supabase-server';

const loginSchema = z.object({ username: z.string().trim().min(1).max(100), password: z.string().min(1).max(256) }).strict();

export async function GET(request: Request) {
  const access = await requireAdmin(request);
  if (!access.ok) return access.response;
  return NextResponse.json({ username: access.username }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  const supabase = getSupabaseAdmin();
  if (!supabase || !process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 16) {
    return NextResponse.json({ error: 'Admin login is not configured. Set the admin credentials and Supabase keys in Vercel.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > 4000) return NextResponse.json({ error: 'Invalid sign-in request.' }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'Enter your username and password.' }, { status: 400 });
  }
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Enter your username and password.' }, { status: 400 });

  try {
    if (!(await allowRequest(supabase, request, 'admin-login'))) {
      return NextResponse.json({ error: 'Too many sign-in attempts. Wait 15 minutes and try again.' }, { status: 429, headers: { 'Cache-Control': 'no-store' } });
    }
  } catch {
    return NextResponse.json({ error: 'Admin login rate limiting is not configured. Run the latest Supabase schema.' }, { status: 503 });
  }

  if (!validateAdminCredentials(parsed.data.username, parsed.data.password)) {
    return NextResponse.json({ error: 'Incorrect username or password.' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  }
  const session = createAdminSession();
  const response = NextResponse.json({ username: process.env.ADMIN_USERNAME }, { headers: { 'Cache-Control': 'no-store' } });
  setAdminSessionCookie(response, session.value, session.maxAge);
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  response.cookies.set(ADMIN_SESSION_COOKIE, '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: 0 });
  return response;
}
