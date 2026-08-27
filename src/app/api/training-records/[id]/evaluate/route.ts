import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/storage/database/supabase-client";

// 人工评估记录
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { evaluatorName, evaluationScore, evaluationComment } = body;

    const db = getSupabaseClient();

    const { data, error } = await db
      .from("training_records")
      .update({
        evaluator_name: evaluatorName,
        evaluation_score: evaluationScore,
        evaluation_comment: evaluationComment,
        evaluated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, record: data });
  } catch (error: any) {
    console.error("[training-records evaluate] error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "评估失败" },
      { status: 500 }
    );
  }
}
