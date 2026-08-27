import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/storage/database/supabase-client";

type RouteParams = Promise<{ id: string }>;

export async function GET(_request: Request, { params }: { params: RouteParams }) {
  try {
    const { id } = await params;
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
    console.error("[training-record detail] error:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "查询失败" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, { params }: { params: RouteParams }) {
  try {
    const { id } = await params;
    const client = await getSupabaseClient();
    const { error } = await client.from("training_records").delete().eq("id", id);
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("[training-record delete] error:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "删除失败" },
      { status: 500 }
    );
  }
}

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
