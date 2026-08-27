import { NextRequest, NextResponse } from "next/server";
import { dermStore } from "@/lib/dermatology2/store";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { error: "缺少 id" },
        { status: 400 }
      );
    }
    const data = await dermStore.getSessionDetail(id);
    return NextResponse.json({ success: true, data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "获取会话详情失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
