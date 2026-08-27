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

// 获取单条记录详情（管理端，带 chat_messages）
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!verifyAdminToken(request)) {
      return NextResponse.json(
        { success: false, error: "未授权" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const db = getSupabaseClient();

    const { data, error } = await db
      .from("training_records")
      .select("*")
      .eq("id", parseInt(id, 10))
      .single();

    if (error) throw error;

    if (!data) {
      return NextResponse.json(
        { success: false, error: "记录不存在" },
        { status: 404 }
      );
    }

    // 字段名转换为 camelCase
    const record: any = data;
    const camelCased = {
      id: record.id,
      department: record.department,
      doctorName: record.doctor_name,
      patientName: record.patient_name,
      caseId: record.case_id,
      caseTitle: record.case_name,
      score: record.score,
      totalScore: record.total_score,
      status: record.status,
      durationSec: record.duration_sec,
      inquiryScore: record.inquiry_score,
      diagnosisScore: record.diagnosis_score,
      treatmentScore: record.treatment_score,
      chatLog: record.chat_messages,
      evaluatorName: record.evaluator_name,
      evaluationScore: record.evaluation_score,
      evaluationComment: record.evaluation_comment,
      evaluatedAt: record.evaluated_at,
      createdAt: record.created_at,
      completedAt: record.completed_at,
    };

    return NextResponse.json({ success: true, record: camelCased });
  } catch (error: any) {
    console.error("[training-records admin detail] error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "获取详情失败" },
      { status: 500 }
    );
  }
}

// 删除记录（管理端）
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!verifyAdminToken(request)) {
      return NextResponse.json(
        { success: false, error: "未授权" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const db = getSupabaseClient();

    const { error } = await db
      .from("training_records")
      .delete()
      .eq("id", parseInt(id, 10));

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("[training-records admin delete] error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "删除失败" },
      { status: 500 }
    );
  }
}
