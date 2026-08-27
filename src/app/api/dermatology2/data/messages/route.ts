import { NextRequest, NextResponse } from "next/server";
import { dermStore } from "@/lib/dermatology2/store";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      session_id,
      role,
      content,
      image_url,
      is_prescription,
      prescription_data,
    } = body as {
      session_id: string;
      role: string;
      content: string;
      image_url?: string;
      is_prescription?: boolean;
      prescription_data?: Record<string, unknown>;
    };

    if (!session_id || !role || !content) {
      return NextResponse.json(
        { error: "缺少必填字段" },
        { status: 400 }
      );
    }

    const data = await dermStore.addMessage({
      session_id,
      role,
      content,
      image_url,
      is_prescription: is_prescription ? 1 : 0,
      prescription_data,
    });

    return NextResponse.json({ success: true, data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "保存消息失败";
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

    const data = await dermStore.getMessages(sessionId);
    return NextResponse.json({ success: true, data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "查询消息失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
