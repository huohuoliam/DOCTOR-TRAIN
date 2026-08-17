// 儿科会话保存接口（简化版）
// 完整版本使用 Supabase 存储，这里先做占位接口，返回成功避免前端报错
// 后续接入运营后台时再对接真实存储

import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    // 仅打印日志，不做真实存储
    console.log(
      "[pediatrics/session] 收到会话保存请求:",
      body.sessionId,
      body.caseName,
      "得分:",
      body.finalScore
    );
    return NextResponse.json({ success: true, sessionId: body.sessionId });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[pediatrics/session] 保存失败:", message);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
