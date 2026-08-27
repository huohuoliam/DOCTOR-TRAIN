import { NextRequest, NextResponse } from "next/server";
import { dermStore } from "@/lib/dermatology2/store";

export async function GET(request: NextRequest) {
  try {
    const stats = await dermStore.getStats();
    return NextResponse.json({ success: true, data: stats });
  } catch (err) {
    const message = err instanceof Error ? err.message : "获取统计失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
