import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/storage/database/supabase-client";

function verifyAdminToken(request: Request): boolean {
  const token = request.headers.get("X-Admin-Token");
  if (!token) return false;
  try {
    const decoded = Buffer.from(token, "base64").toString();
    return decoded.startsWith("admin:");
  } catch {
    return false;
  }
}

// CSV 导出
export async function GET(request: Request) {
  try {
    if (!verifyAdminToken(request)) {
      return NextResponse.json(
        { success: false, error: "未授权" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const department = searchParams.get("department");
    const doctorName = searchParams.get("doctorName");
    const status = searchParams.get("status");

    const db = getSupabaseClient();

    let query = db.from("training_records").select("*");

    if (department) {
      query = query.eq("department", department);
    }
    if (doctorName) {
      query = query.ilike("doctor_name", `%${doctorName}%`);
    }
    if (status) {
      query = query.eq("status", status);
    }

    const { data, error } = await query.order("created_at", { ascending: false });

    if (error) throw error;

    const records = data || [];

    // 生成 CSV
    const headers = [
      "ID",
      "科室",
      "医生姓名",
      "患者姓名",
      "病例ID",
      "病例名称",
      "AI评分",
      "总分",
      "状态",
      "问诊时长(秒)",
      "问诊评分",
      "诊断评分",
      "治疗评分",
      "评估人",
      "人工评分",
      "评估意见",
      "创建时间",
      "完成时间",
    ];

    const statusMap: Record<string, string> = {
      pending: "待完成",
      in_progress: "进行中",
      completed: "已完成",
    };

    const rows = records.map((r: any) => [
      r.id,
      r.department,
      r.doctor_name,
      r.patient_name,
      r.case_id,
      r.case_name,
      r.score ?? "",
      r.total_score ?? "",
      statusMap[r.status] || r.status,
      r.duration_sec ?? "",
      r.inquiry_score ?? "",
      r.diagnosis_score ?? "",
      r.treatment_score ?? "",
      r.evaluator_name ?? "",
      r.evaluation_score ?? "",
      (r.evaluation_comment || "").replace(/\n/g, " "),
      r.created_at ? new Date(r.created_at).toLocaleString("zh-CN") : "",
      r.completed_at ? new Date(r.completed_at).toLocaleString("zh-CN") : "",
    ]);

    const csvContent =
      "\uFEFF" +
      [headers.join(","), ...rows.map((r) => r.map((cell) => `"${cell}"`).join(","))].join("\n");

    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="training_records_${Date.now()}.csv"`,
      },
    });
  } catch (error: any) {
    console.error("[training-records admin export] error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "导出失败" },
      { status: 500 }
    );
  }
}
