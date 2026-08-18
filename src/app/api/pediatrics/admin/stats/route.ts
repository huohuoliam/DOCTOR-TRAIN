import { NextRequest, NextResponse } from "next/server";
import { getStats } from "@/lib/pediatrics/session-store";

const ADMIN_TOKEN = "pedia_admin_2024";

export async function GET(req: NextRequest) {
  const token = req.cookies.get("pedia_admin_token")?.value;
  if (token !== ADMIN_TOKEN) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const stats = getStats();
  return NextResponse.json({ success: true, data: stats });
}
