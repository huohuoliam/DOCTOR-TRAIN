import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/pediatrics/admin-auth";
import { getStats } from "@/lib/pediatrics/session-store";



export async function GET(req: NextRequest) {
  
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const stats = getStats();
  return NextResponse.json({ success: true, data: stats });
}
