import { NextRequest, NextResponse } from "next/server";
import { dermStore } from "@/lib/dermatology2/store";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      session_id,
      score,
      breakdown,
      deductions,
      highlights,
      suggestions,
    } = body as {
      session_id: string;
      score: number;
      breakdown?: unknown;
      deductions?: unknown;
      highlights?: unknown;
      suggestions?: unknown;
    };

    const ev = await dermStore.addEvaluation({
      session_id,
      score,
      breakdown,
      deductions,
      highlights,
      suggestions,
    });

    // 同步更新会话
    await dermStore.updateSession(session_id, {
      status: "completed",
      total_score: score,
      end_time: ev.created_at,
    });

    return NextResponse.json({ success: true, data: ev });
  } catch (err) {
    const message = err instanceof Error ? err.message : "保存评估失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("session_id");

    if (!sessionId) {
      return NextResponse.json(
        { error: "缺少 session_id" },
        { status: 400 }
      );
    }

    const ev = await dermStore.getEvaluationBySession(sessionId);
    return NextResponse.json({ success: true, data: ev || null });
  } catch (err) {
    const message = err instanceof Error ? err.message : "查询评估失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
