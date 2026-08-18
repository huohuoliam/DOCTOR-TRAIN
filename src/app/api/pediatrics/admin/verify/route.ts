import { NextResponse } from "next/server";
import { ADMIN_PASSWORD, ADMIN_TOKEN } from "@/lib/pediatrics/admin-auth";

export async function POST(request: Request) {
  try {
    const { password } = await request.json();
    
    if (password === ADMIN_PASSWORD) {
      const response = NextResponse.json({ success: true, token: ADMIN_TOKEN });
      response.cookies.set("pedia_admin_token", ADMIN_TOKEN, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      return response;
    }
    
    return NextResponse.json(
      { error: "账号或密码错误" },
      { status: 401 }
    );
  } catch {
    return NextResponse.json(
      { error: "请求失败" },
      { status: 400 }
    );
  }
}
