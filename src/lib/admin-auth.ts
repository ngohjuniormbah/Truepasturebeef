import 'server-only';

import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from './supabase-server';

export type AdminAccess =
  | { ok: true; userId: string; email: string | null; supabase: NonNullable<ReturnType<typeof getSupabaseAdmin>> }
  | { ok: false; response: NextResponse };

export async function requireAdmin(request: Request): Promise<AdminAccess> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const serviceClient = getSupabaseAdmin();
  if (!url || !publishableKey || !serviceClient) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Admin tools are not connected yet. Configure Supabase and run the latest schema.' },
        { status: 503, headers: { 'Cache-Control': 'no-store' } }
      ),
    };
  }

  const token = request.headers.get('authorization')?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    return { ok: false, response: NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 }) };
  }

  const authClient = createClient(url, publishableKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !authData.user) {
    return { ok: false, response: NextResponse.json({ error: 'Your session has expired. Please sign in again.' }, { status: 401 }) };
  }

  const { data: adminRow, error: adminError } = await serviceClient
    .from('admin_users')
    .select('user_id')
    .eq('user_id', authData.user.id)
    .maybeSingle();
  if (adminError) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Admin access is not configured. Run the latest Supabase schema and add your admin user.' },
        { status: 503, headers: { 'Cache-Control': 'no-store' } }
      ),
    };
  }
  if (!adminRow) {
    return { ok: false, response: NextResponse.json({ error: 'This account does not have admin access.' }, { status: 403 }) };
  }

  return { ok: true, userId: authData.user.id, email: authData.user.email ?? null, supabase: serviceClient };
}
