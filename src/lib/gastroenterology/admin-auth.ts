import crypto from 'node:crypto';
import type { NextRequest } from 'next/server';

/**
 * 管理员账号（默认 admin / admin@2026），支持环境变量覆盖：
 *   ADMIN_USERNAME  管理员用户名
 *   ADMIN_PASSWORD  管理员密码
 *   ADMIN_SECRET    签名密钥（用于 cookie token）
 * 训练系统，用极简的账号密码 + HMAC-signed cookie 即可满足需求。
 */
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin@2026';
const ADMIN_SECRET = process.env.ADMIN_SECRET || 'coze-consult-training-secret-2026';

/** cookie 名与有效期（单位秒） */
export const ADMIN_COOKIE_NAME = 'admin_token';
export const ADMIN_COOKIE_MAX_AGE = 60 * 60 * 8; // 8 小时

function sign(payload: string): string {
  return crypto.createHmac('sha256', ADMIN_SECRET).update(payload).digest('hex').slice(0, 32);
}

/** 生成 cookie token（内部结构：base64(user:iat:sig)） */
export function issueAdminToken(user: string): string {
  const iat = Date.now();
  const payload = `${user}:${iat}`;
  const sig = sign(payload);
  return Buffer.from(`${payload}:${sig}`, 'utf-8').toString('base64');
}

interface AdminSession {
  user: string;
  iat: number;
}

/** 校验 cookie token；不合法或过期返回 null */
export function verifyAdminToken(token: string | undefined | null): AdminSession | null {
  if (!token) return null;
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const parts = decoded.split(':');
    if (parts.length !== 3) return null;
    const [user, iatStr, sig] = parts;
    if (sign(`${user}:${iatStr}`) !== sig) return null;
    const iat = Number(iatStr);
    if (!Number.isFinite(iat)) return null;
    if (Date.now() - iat > ADMIN_COOKIE_MAX_AGE * 1000) return null;
    return { user, iat };
  } catch {
    return null;
  }
}

/** 校验账号密码 */
export function validateAdminCredentials(username: string, password: string): boolean {
  return typeof username === 'string' && typeof password === 'string' && username === ADMIN_USERNAME && password === ADMIN_PASSWORD;
}

/** 从请求 cookie 拿到 session（如未登录返回 null） */
export function getAdminSession(req: NextRequest): AdminSession | null {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminToken(token);
}

/** 返回未授权 Response */
export function unauthorized(): Response {
  return new Response(JSON.stringify({ error: '未登录或登录已过期', code: 'UNAUTHORIZED' }), {
    status: 401,
    headers: { 'Content-Type': 'application/json' },
  });
}

/**
 * 鉴权守卫：校验请求 cookie，合法返回 { ok: true, user }，否则返回 { ok: false, error }。
 * 在 API Route 中使用：const auth = requireAdmin(request); if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: 401 });
 */
export function requireAdmin(req: NextRequest): { ok: true; user: string } | { ok: false; error: string } {
  const session = getAdminSession(req);
  if (!session) return { ok: false, error: '未登录或登录已过期' };
  return { ok: true, user: session.user };
}
