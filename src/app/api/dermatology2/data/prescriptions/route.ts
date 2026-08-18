import { NextRequest, NextResponse } from "next/server";

// 处方API占位 - 皮肤科2应用内调用，返回空数据
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    return NextResponse.json({
      success: true,
      data: {
        id: `rx_${Date.now()}`,
        ...body,
        created_at: new Date().toISOString(),
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "保存处方失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("session_id");
    return NextResponse.json({ success: true, data: [] });
  } catch (err) {
    const message = err instanceof Error ? err.message : "查询处方失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
