import { NextRequest, NextResponse } from "next/server";
import { getSessionById } from "@/lib/pediatrics/session-store";

const ADMIN_TOKEN = "pedia_admin_2024";

export async function GET(req: NextRequest) {
  const token = req.cookies.get("pedia_admin_token")?.value;
  if (token !== ADMIN_TOKEN) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const url = new URL(req.url);
  const id = url.searchParams.get("id") || "";
  const session = getSessionById(id);

  if (!session) {
    return NextResponse.json({ error: "会话不存在" }, { status: 404 });
  }

  return NextResponse.json({ success: true, data: session });
}
