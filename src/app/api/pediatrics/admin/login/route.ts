import { NextRequest, NextResponse } from "next/server";
import { ADMIN_TOKEN, ADMIN_PASSWORD } from "@/lib/pediatrics/admin-auth";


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
