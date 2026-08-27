import { NextRequest, NextResponse } from "next/server";
import { dermStore, type DermSession } from "@/lib/dermatology2/store";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { doctor_name, case_type, start_time } = body as {
      doctor_name?: string;
      case_type: string;
      start_time?: string;
    };

    const data = await dermStore.createSession({
      doctor_name,
      case_type,
      start_time: start_time || new Date().toISOString(),
    });

    return NextResponse.json({ success: true, data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "创建会话失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const caseType = searchParams.get("case_type") || undefined;
    const status = searchParams.get("status") || undefined;
    const sortBy = searchParams.get("sort_by") || "created_at";
    const sortOrder =
      (searchParams.get("sort_order") as "asc" | "desc") || "desc";
    const page = parseInt(searchParams.get("page") || "1", 10);
    const pageSize = parseInt(searchParams.get("page_size") || "50", 10);

    const { data, total } = await dermStore.listSessions({
      case_type: caseType,
      status,
      sort_by: sortBy,
      sort_order: sortOrder,
      page,
      page_size: pageSize,
    });

    // 补全评估信息
    const enriched = await Promise.all(data.map(async (s) => {
      const ev = await dermStore.getEvaluationBySession(s.id);
      if (ev) {
        return {
          ...s,
          status: s.status === "in_progress" ? "completed" : s.status,
          total_score: s.total_score ?? ev.score,
          end_time: s.end_time ?? ev.created_at,
        };
      }
      return s;
    }));

    return NextResponse.json({
      success: true,
      data: enriched,
      pagination: {
        page,
        page_size: pageSize,
        total,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "查询会话列表失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updates } = body as {
      id: string;
      status?: "in_progress" | "completed";
      end_time?: string;
      total_score?: number;
    };

    const updated = await dermStore.updateSession(id, updates as Partial<DermSession>);
    if (!updated) {
      return NextResponse.json(
        { error: "会话不存在" },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "更新会话失败";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
