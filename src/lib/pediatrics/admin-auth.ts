import type { NextRequest } from "next/server";

export const ADMIN_TOKEN = "pedia_admin_2024";
export const ADMIN_PASSWORD = "admin123";
export const ADMIN_USERNAME = "admin";

export function getAdminToken(req: NextRequest): string | null {
  // 优先从 header 取（前端用 X-Admin-Token）
  const headerToken = req.headers.get("x-admin-token");
  if (headerToken) return headerToken;
  // 兜底：从 cookie 取
  const cookieToken = req.cookies.get("pedia_admin_token")?.value;
  if (cookieToken) return cookieToken;
  return null;
}

export function isAdminAuthorized(req: NextRequest): boolean {
  const token = getAdminToken(req);
  return token === ADMIN_TOKEN;
}
