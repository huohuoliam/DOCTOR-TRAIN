import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/pediatrics/admin-auth";
import { getStats } from "@/lib/pediatrics/session-store";



export async function GET(req: NextRequest) {
  
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  try {
    const stats = await getStats();
    return NextResponse.json({ success: true, data: stats });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[pediatrics/admin/stats] 查询失败:", message);
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
