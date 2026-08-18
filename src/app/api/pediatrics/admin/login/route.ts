import { NextRequest, NextResponse } from "next/server";

const ADMIN_PASSWORD = "admin123";
const ADMIN_TOKEN = "pedia_admin_2024";

export async function POST(req: NextRequest) {
  try {
    const { password } = await req.json();
    if (password !== ADMIN_PASSWORD) {
      return NextResponse.json({ success: false, message: "密码错误" });
    }
    const response = NextResponse.json({ success: true, token: ADMIN_TOKEN });
    response.cookies.set("pedia_admin_token", ADMIN_TOKEN, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });
    return response;
  } catch (e) {
    return NextResponse.json({ success: false, message: "参数错误" });
  }
}
