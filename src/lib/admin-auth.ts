import 'server-only';

import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from './supabase-server';

export const ADMIN_SESSION_COOKIE = 'tpb_admin_session';
const SESSION_SECONDS = 60 * 60 * 12;

export type AdminAccess =
  | { ok: true; userId: string; username: string; supabase: NonNullable<ReturnType<typeof getSupabaseAdmin>> }
  | { ok: false; response: NextResponse };

function signature(expires: string) {
  return createHmac('sha256', process.env.SUPABASE_SERVICE_ROLE_KEY || '')
    .update(`${process.env.ADMIN_USERNAME}:${expires}`)
    .digest('hex');
}

function matchesSecret(actual: string, expected: string) {
  const actualHash = createHash('sha256').update(actual).digest();
  const expectedHash = createHash('sha256').update(expected).digest();
  return timingSafeEqual(actualHash, expectedHash);
}

export function validateAdminCredentials(username: string, password: string) {
  const expectedUsername = process.env.ADMIN_USERNAME;
  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (!expectedUsername || !expectedPassword || expectedPassword.length < 16) return false;
  return matchesSecret(username, expectedUsername) && matchesSecret(password, expectedPassword);
}

export function createAdminSession() {
  const expires = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  return { value: `${expires}.${signature(expires)}`, maxAge: SESSION_SECONDS };
}

export function setAdminSessionCookie(response: NextResponse, value: string, maxAge: number) {
  response.cookies.set(ADMIN_SESSION_COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge,
  });
}

function cookieValue(request: Request) {
  const header = request.headers.get('cookie') || '';
  const item = header.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${ADMIN_SESSION_COOKIE}=`));
  return item?.slice(ADMIN_SESSION_COOKIE.length + 1) || '';
}

export async function requireAdmin(request: Request): Promise<AdminAccess> {
  const supabase = getSupabaseAdmin();
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (!supabase || !username || !password || password.length < 16) {
    return { ok: false, response: NextResponse.json({ error: 'Set the Supabase keys and admin credentials in Vercel.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } }) };
  }

  const [expires, suppliedSignature] = cookieValue(request).split('.');
  if (!expires || !suppliedSignature || !/^\d{10}$/.test(expires) || Number(expires) <= Math.floor(Date.now() / 1000)) {
    return { ok: false, response: NextResponse.json({ error: 'Sign in to continue.' }, { status: 401, headers: { 'Cache-Control': 'no-store' } }) };
  }
  const expected = signature(expires);
  if (!/^[a-f0-9]{64}$/.test(suppliedSignature) || !timingSafeEqual(Buffer.from(suppliedSignature), Buffer.from(expected))) {
    return { ok: false, response: NextResponse.json({ error: 'Sign in to continue.' }, { status: 401, headers: { 'Cache-Control': 'no-store' } }) };
  }
  return { ok: true, userId: 'admin', username, supabase };
}
