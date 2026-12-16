import 'server-only';

import { createHmac } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';

export async function allowRequest(
  supabase: SupabaseClient,
  request: Request,
  bucket: 'order' | 'inquiry' | 'admin-login'
): Promise<boolean> {
  const ipAddress =
    request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown';
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) return false;

  const key = createHmac('sha256', secret).update(`${bucket}:${ipAddress}`).digest('hex');
  const { data, error } = await supabase.rpc('consume_api_rate_limit', {
    p_key: key,
    p_max_requests: bucket === 'admin-login' ? 5 : 5,
    p_window_seconds: bucket === 'admin-login' ? 900 : 600,
  });
  if (error) throw new Error('Request protection is not configured.');
  return data === true;
}
