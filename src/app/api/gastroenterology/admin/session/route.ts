import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/gastroenterology/admin-auth';

export async function GET(req: NextRequest) {
  const session = getAdminSession(req);
  if (!session) {
    return NextResponse.json({ authenticated: false });
  }
  return NextResponse.json({ authenticated: true, user: session.user });
}
