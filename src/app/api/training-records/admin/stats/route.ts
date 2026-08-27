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

// 统计数据
export async function GET(request: Request) {
  try {
    if (!verifyAdminToken(request)) {
      return NextResponse.json(
        { success: false, error: "未授权" },
        { status: 401 }
      );
    }

    const db = getSupabaseClient();

    // 总数和平均分
    const { data: allRecords, error } = await db
      .from("training_records")
      .select("score, duration_sec, status, department, case_id, case_name, doctor_name");

    if (error) throw error;

    const records = allRecords || [];
    const total = records.length;

    const completed = records.filter((r: any) => r.status === "completed");
    const completedCount = completed.length;
    const completedRate = total > 0 ? Math.round((completedCount / total) * 100) : 0;

    const avgScore = completedCount > 0
      ? Math.round(completed.reduce((sum: number, r: any) => sum + (r.score || 0), 0) / completedCount)
      : 0;

    const avgDuration = completedCount > 0
      ? Math.round(completed.reduce((sum: number, r: any) => sum + (r.duration_sec || 0), 0) / completedCount)
      : 0;

    // 科室分布
    const deptMap = new Map<string, any>();
    for (const r of records as any[]) {
      const dept = r.department || "未分类";
      const existing = deptMap.get(dept) || { count: 0, totalScore: 0 };
      existing.count++;
      if (r.score) existing.totalScore += r.score;
      deptMap.set(dept, existing);
    }
    const departmentStats = Array.from(deptMap.entries()).map(([dept, d]: [string, any]) => ({
      department: dept,
      count: d.count,
      avgScore: d.count > 0 ? Math.round(d.totalScore / d.count) : 0,
    }));

    // 病例分布
    const caseMap = new Map<string, any>();
    for (const r of records as any[]) {
      if (!r.case_id) continue;
      const key = r.case_id;
      const existing = caseMap.get(key) || { caseId: r.case_id, caseName: r.case_name || r.case_id, count: 0, totalScore: 0 };
      existing.count++;
      if (r.score) existing.totalScore += r.score;
      caseMap.set(key, existing);
    }
    const caseStats = Array.from(caseMap.values()).map((c: any) => ({
      ...c,
      avgScore: c.count > 0 ? Math.round(c.totalScore / c.count) : 0,
    }));

    // 医生排行（前 10）
    const doctorMap = new Map<string, any>();
    for (const r of records as any[]) {
      if (!r.doctor_name) continue;
      const key = r.doctor_name;
      const existing = doctorMap.get(key) || { doctorName: r.doctor_name, count: 0, totalScore: 0 };
      existing.count++;
      if (r.score) existing.totalScore += r.score;
      doctorMap.set(key, existing);
    }
    const doctorRanking = Array.from(doctorMap.values())
      .map((d: any) => ({ ...d, avgScore: d.count > 0 ? Math.round(d.totalScore / d.count) : 0 }))
      .sort((a: any, b: any) => b.avgScore - a.avgScore)
      .slice(0, 10);

    return NextResponse.json({
      success: true,
      stats: {
        total,
        completedCount,
        completedRate,
        avgScore,
        avgDuration,
      },
      departmentStats,
      caseStats,
      doctorRanking,
    });
  } catch (error: any) {
    console.error("[training-records admin stats] error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "获取统计失败" },
      { status: 500 }
    );
  }
}
