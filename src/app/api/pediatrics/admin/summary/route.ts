import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/pediatrics/admin-auth";
import { getStats } from "@/lib/pediatrics/session-store";

export async function GET(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  try {
    const stats = await getStats();

    return NextResponse.json({
      summary: {
        total: stats.total,
        avgScore: stats.avgScore,
        avgInquiry: stats.avgInquiry,
        avgExam: stats.avgExam,
        avgDiagnosis: stats.avgDiagnosis,
        avgDurationMin: stats.avgDurationMin,
        fullFlowRate: stats.fullFlowRate,
      },
      caseDistribution: stats.caseDistribution,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[pediatrics/admin/summary] 查询失败:", message);
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
