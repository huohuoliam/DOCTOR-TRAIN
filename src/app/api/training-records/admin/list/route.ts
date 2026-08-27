import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/storage/database/supabase-client";

const ADMIN_PASSWORD = "admin123";

export async function GET(request: Request) {
  try {
    // 简单鉴权：X-Admin-Token header 或 Authorization Bearer
    const token = request.headers.get("X-Admin-Token") || 
      request.headers.get("Authorization")?.replace("Bearer ", "");
    
    if (!token) {
      return NextResponse.json({ success: false, error: "未授权" }, { status: 401 });
    }
    
    // 解码 token (Base64 -> admin:timestamp)
    try {
      const decoded = atob(token);
      const [username, timestamp] = decoded.split(":");
      if (username !== "admin" || !timestamp) {
        return NextResponse.json({ success: false, error: "token无效" }, { status: 401 });
      }
      // 24小时过期
      if (Date.now() - parseInt(timestamp) > 24 * 60 * 60 * 1000) {
        return NextResponse.json({ success: false, error: "token已过期" }, { status: 401 });
      }
      // 验证密码
      if (token !== btoa(`${username}:${timestamp}`) || !isValidTimestamp(parseInt(timestamp))) {
        return NextResponse.json({ success: false, error: "token无效" }, { status: 401 });
      }
    } catch {
      // 如果不是 base64 token，也可以直接传密码
      if (token !== ADMIN_PASSWORD) {
        return NextResponse.json({ success: false, error: "未授权" }, { status: 401 });
      }
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const size = parseInt(searchParams.get("size") || "20");
    const department = searchParams.get("department");
    const doctorName = searchParams.get("doctorName") || searchParams.get("doctor_name");
    const status = searchParams.get("status");

    const client = await getSupabaseClient();
    let query = client.from("training_records").select("*", { count: "exact" });

    if (department) query = query.eq("department", department);
    if (doctorName) query = query.ilike("doctor_name", `%${doctorName}%`);
    if (status) query = query.eq("status", status);

    const { data, error, count } = await query
      .order("created_at", { ascending: false })
      .range((page - 1) * size, page * size - 1);

    if (error) throw error;

    const rows = (data || []).map(mapToCamelCase);

    return NextResponse.json({
      success: true,
      data: {
        rows,
        total: count || 0,
        page,
        size,
      },
    });
  } catch (error: unknown) {
    console.error("[training-records admin list] error:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "查询失败" },
      { status: 500 }
    );
  }
}

function isValidTimestamp(ts: number): boolean {
  const now = Date.now();
  return ts <= now && ts > now - 24 * 60 * 60 * 1000;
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
