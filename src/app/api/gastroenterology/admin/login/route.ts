import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_MAX_AGE,
  ADMIN_COOKIE_NAME,
  issueAdminToken,
  validateAdminCredentials,
} from '@/lib/gastroenterology/admin-auth';

interface LoginBody {
  username?: string;
  password?: string;
}

export async function POST(req: NextRequest) {
  let body: LoginBody = {};
  try {
    body = (await req.json()) as LoginBody;
  } catch {
    return NextResponse.json({ error: '请求格式错误' }, { status: 400 });
  }
  const username = (body.username || '').trim();
  const password = body.password || '';
  if (!username || !password) {
    return NextResponse.json({ error: '请输入用户名与密码' }, { status: 400 });
  }
  if (!validateAdminCredentials(username, password)) {
    return NextResponse.json({ error: '用户名或密码错误' }, { status: 401 });
  }
  const token = issueAdminToken(username);
  const res = NextResponse.json({ ok: true, user: username });
  res.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: ADMIN_COOKIE_MAX_AGE,
  });
  return res;
}
