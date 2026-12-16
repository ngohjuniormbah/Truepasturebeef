import { requireAdmin } from '../../../../lib/admin-auth';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const access = await requireAdmin(request);
  if (!access.ok) return access.response;
  return NextResponse.json({ userId: access.userId, email: access.email }, { headers: { 'Cache-Control': 'no-store' } });
}
