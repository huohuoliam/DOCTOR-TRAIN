import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/storage/database/supabase-client";

// 保存训练记录
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      department,
      doctorName,
      patientName,
      caseId,
      caseTitle,
      score,
      totalScore,
      status,
      durationSec,
      inquiryScore,
      diagnosisScore,
      treatmentScore,
      chatLog,
      sessionId,
    } = body;

    const db = getSupabaseClient();

    const { data, error } = await db
      .from("training_records")
      .insert({
        department: department || "general",
        doctor_name: doctorName || "匿名医生",
        patient_name: patientName || "",
        case_id: caseId || "",
        case_name: caseTitle || "",
        score: typeof score === "number" ? score : 0,
        total_score: typeof totalScore === "number" ? totalScore : 100,
        status: status || "completed",
        duration_sec: durationSec || 0,
        inquiry_score: inquiryScore || 0,
        diagnosis_score: diagnosisScore || 0,
        treatment_score: treatmentScore || 0,
        chat_messages: chatLog || [],
        session_id: sessionId || null,
      })
      .select("id")
      .single();

    if (error) throw error;

    return NextResponse.json({
      success: true,
      id: data?.id,
    });
  } catch (error: any) {
    console.error("[training-records] save error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "保存失败" },
      { status: 500 }
    );
  }
}

// 获取列表（按科室/分页，无鉴权，用于简单查询）
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const department = searchParams.get("department");
    const limit = parseInt(searchParams.get("limit") || "20", 10);
    const offset = parseInt(searchParams.get("offset") || "0", 10);

    const db = getSupabaseClient();

    let query = db.from("training_records").select("*", { count: "exact" });

    if (department) {
      query = query.eq("department", department);
    }

    const { data, error, count } = await query
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    return NextResponse.json({
      success: true,
      records: data || [],
      total: count || 0,
    });
  } catch (error: any) {
    console.error("[training-records] list error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "查询失败" },
      { status: 500 }
    );
  }
}
