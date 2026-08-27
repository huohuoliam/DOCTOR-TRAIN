import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/storage/database/supabase-client";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const client = await getSupabaseClient();

    // 前端 camelCase → 数据库 snake_case
    const recordData: Record<string, unknown> = {
      doctor_name: body.doctorName || body.doctor_name || "",
      doctor_id: body.doctorId || body.doctor_id || "",
      department: body.department || "",
      case_name: body.caseName || body.case_name || body.caseTitle || "",
      case_id: body.caseId || body.case_id || "",
      score: body.score ?? 0,
      max_score: body.maxScore ?? body.max_score ?? 100,
      level: body.level || "未评估",
      total_messages: body.totalMessages ?? body.total_messages ?? 0,
      duration_sec: body.duration ?? body.durationSec ?? 0,
      violations: body.violations ?? 0,
      evaluation_summary: body.evaluationSummary || body.evaluation_summary || null,
      evaluation_items: body.evaluationItems || body.evaluation_items || [],
      messages: body.messages || body.chatLog || body.chat_messages || [],
      patient_info: body.patientInfo || body.patient_info || body.patientName || "",
      manual_review: body.manualReview || body.manual_review || { status: "pending" },
      status: body.status || "completed",
      completed_at: body.completedAt ? new Date(body.completedAt).toISOString() : body.completed_at || new Date().toISOString(),
    };

    const { data, error } = await client
      .from("training_records")
      .insert(recordData)
      .select("id")
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, id: data.id });
  } catch (error: unknown) {
    console.error("[training-records] save error:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "保存失败" },
      { status: 500 }
    );
  }
}

// 获取单条记录详情
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "缺少id参数" }, { status: 400 });
    }

    const client = await getSupabaseClient();
    const { data, error } = await client
      .from("training_records")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;
    if (!data) {
      return NextResponse.json({ success: false, error: "记录不存在" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: mapToCamelCase(data) });
  } catch (error: unknown) {
    console.error("[training-records] get error:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "查询失败" },
      { status: 500 }
    );
  }
}

// snake_case → camelCase 映射
function mapToCamelCase(row: Record<string, unknown>): Record<string, unknown> {
  return {
    id: String(row.id),
    doctorName: row.doctor_name || "",
    doctorId: row.doctor_id || "",
    department: row.department || "",
    caseName: row.case_name || row.case_title || "",
    caseId: row.case_id || "",
    score: row.score ?? 0,
    maxScore: row.max_score ?? 100,
    level: row.level || "未评估",
    totalMessages: row.total_messages ?? 0,
    duration: (row.duration_sec ?? 0) as number,
    completedAt: row.completed_at ? new Date(String(row.completed_at)).getTime() : Date.now(),
    violations: row.violations ?? 0,
    evaluationSummary: row.evaluation_summary || "",
    evaluationItems: row.evaluation_items || [],
    messages: row.messages || row.chat_messages || [],
    patientInfo: row.patient_info || row.patient_name || "",
    manualReview: row.manual_review || { status: "pending" },
    status: row.status || "completed",
  };
}
